"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getClient, getProfile, getTransactions, getTransfers, deleteTransaction, deleteTransfer } from "@/lib/supabase";
import { getCycle } from "@/lib/cycle";
import { formatINR, formatDate } from "@/lib/format";
import { CATEGORIES } from "@/lib/constants";
import type { Profile, Transaction, Transfer, AccountConfig } from "@/lib/types";
import TxnRow    from "@/components/transactions/TxnRow";
import BottomNav from "@/components/layout/BottomNav";
import AddEntryModal  from "@/components/modals/AddEntryModal";
import TransferModal  from "@/components/modals/TransferModal";

export default function TransactionsPage() {
  const router = useRouter();
  const [profile,      setProfile]      = useState<Profile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transfers,    setTransfers]    = useState<Transfer[]>([]);
  const [userId,       setUserId]       = useState("");
  const [loading,      setLoading]      = useState(true);
  const [showAdd,      setShowAdd]      = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [filterCat,    setFilterCat]    = useState<string>("all");
  const [filterAcc,    setFilterAcc]    = useState<string>("all");

  const load = useCallback(async () => {
    const supabase = getClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    setUserId(user.id);
    const [p, txns, trs] = await Promise.all([
      getProfile(user.id), getTransactions(user.id), getTransfers(user.id),
    ]);
    if (!p?.onboarding_done) { router.replace("/onboarding"); return; }
    setProfile(p); setTransactions(txns); setTransfers(trs); setLoading(false);
  }, [router]);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neon-blue/30 border-t-neon-blue" />
    </div>
  );
  if (!profile) return null;

  const accounts = profile.accounts as AccountConfig[];

  // Filter transactions
  const filtered = transactions.filter((tx) => {
    if (filterCat !== "all" && tx.category !== filterCat) return false;
    if (filterAcc !== "all" && tx.account_id !== filterAcc) return false;
    return true;
  });

  // All items sorted by date desc (transfers always shown, not filtered by category/account)
  type Row = { kind: "tx"; data: Transaction } | { kind: "tr"; data: Transfer };
  const rows: Row[] = [
    ...filtered.map((t) => ({ kind: "tx" as const, data: t })),
    ...(filterCat === "all" && filterAcc === "all"
      ? transfers.map((t) => ({ kind: "tr" as const, data: t }))
      : []),
  ].sort((a, b) => b.data.date.localeCompare(a.data.date));

  const cycleStats = (() => {
    const cycle = getCycle(new Date(), profile.cycle_start_day ?? 20);
    const cycleRows = filtered.filter((t) => {
      const d = new Date(t.date);
      return d >= cycle.start && d <= cycle.end;
    });
    let income = 0, expenses = 0;
    for (const t of cycleRows) {
      CATEGORIES[t.category]?.type === "income" ? (income += t.amount) : (expenses += t.amount);
    }
    return { income, expenses };
  })();

  return (
    <div className="flex min-h-screen flex-col bg-navy-900 pb-28 safe-top">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-slate-700">Rs. Ledger</p>
        <h1 className="font-serif text-xl font-semibold text-slate-50">Transaction Log</h1>
        <p className="mt-1 font-mono text-xs text-slate-600">
          This cycle — <span className="text-neon-green">{formatINR(cycleStats.income, true)} in</span>
          {" · "}
          <span className="text-neon-red">{formatINR(cycleStats.expenses, true)} out</span>
        </p>
      </header>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 px-5">
        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setFilterCat("all")}
            className={`shrink-0 rounded-xl border px-3 py-1.5 font-mono text-xs transition-all ${filterCat === "all" ? "border-neon-blue/40 bg-neon-blue/10 text-neon-blue" : "border-white/8 text-slate-500 hover:border-white/16"}`}>
            All
          </button>
          {Object.entries(CATEGORIES).map(([key, meta]) => (
            <button key={key} onClick={() => setFilterCat(key)}
              className={`shrink-0 rounded-xl border px-3 py-1.5 font-mono text-xs transition-all ${filterCat === key ? "border-transparent font-semibold text-navy-900" : "border-white/8 text-slate-500 hover:border-white/16"}`}
              style={filterCat === key ? { backgroundColor: meta.color } : {}}>
              {meta.icon} {meta.label.split(" ")[0]}
            </button>
          ))}
        </div>

        {/* Account filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setFilterAcc("all")}
            className={`shrink-0 rounded-xl border px-3 py-1.5 font-mono text-xs transition-all ${filterAcc === "all" ? "border-neon-blue/40 bg-neon-blue/10 text-neon-blue" : "border-white/8 text-slate-500"}`}>
            All accounts
          </button>
          {accounts.map((acc) => (
            <button key={acc.id} onClick={() => setFilterAcc(acc.id)}
              className={`shrink-0 rounded-xl border px-3 py-1.5 font-mono text-xs transition-all ${filterAcc === acc.id ? "border-transparent text-navy-900 font-semibold" : "border-white/8 text-slate-500"}`}
              style={filterAcc === acc.id ? { backgroundColor: acc.color } : {}}>
              {acc.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="mx-5 overflow-hidden rounded-2xl border border-white/6 bg-navy-800 divide-y divide-white/4">
        {rows.length === 0 && (
          <p className="px-5 py-8 text-center font-mono text-xs text-slate-700">No transactions found</p>
        )}
        {rows.map((row, i) => {
          if (row.kind === "tx") {
            return (
              <TxnRow key={row.data.id ?? i} tx={row.data} accounts={accounts}
                onDelete={async () => { await deleteTransaction(row.data.id); load(); }} />
            );
          }
          const tr = row.data;
          const from = accounts.find((a) => a.id === tr.from_account);
          const to   = accounts.find((a) => a.id === tr.to_account);
          return (
            <div key={tr.id ?? i} className="flex items-center gap-3 px-4 py-3">
              <span className="text-base text-neon-purple">⇄</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-200">{from?.label} → {to?.label}</p>
                <p className="font-mono text-xs text-slate-600">{tr.note || "Transfer"} · {formatDate(tr.date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-medium text-neon-purple">{formatINR(tr.amount, true)}</span>
                <button onClick={async () => { await deleteTransfer(tr.id); load(); }}
                  className="rounded-lg p-1.5 text-slate-700 hover:text-neon-red transition-colors">✕</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <AddEntryModal open={showAdd} onClose={() => setShowAdd(false)}
        accounts={accounts} balances={{}} userId={userId} onSaved={load} />
      <TransferModal open={showTransfer} onClose={() => setShowTransfer(false)}
        accounts={accounts} balances={{}} userId={userId} onSaved={load} />

      <BottomNav onAdd={() => setShowAdd(true)} onTransfer={() => setShowTransfer(true)} />
    </div>
  );
}
