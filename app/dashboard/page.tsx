"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getClient, getProfile, getTransactions, getTransfers } from "@/lib/supabase";
import { computeBalances, computeCycleStats, computeCategoryBreakdown, computeTrendData } from "@/lib/balance";
import { getCycle, getLastNCycles } from "@/lib/cycle";
import { formatINR } from "@/lib/format";
import type { Profile, Transaction, Transfer, AccountConfig } from "@/lib/types";
import StatCards      from "@/components/dashboard/StatCards";
import TrendChart     from "@/components/dashboard/TrendChart";
import BreakdownChart from "@/components/dashboard/BreakdownChart";
import RecentActivity from "@/components/dashboard/RecentActivity";
import BottomNav      from "@/components/layout/BottomNav";
import AddEntryModal  from "@/components/modals/AddEntryModal";
import TransferModal  from "@/components/modals/TransferModal";

export default function DashboardPage() {
  const router = useRouter();
  const [profile,      setProfile]      = useState<Profile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transfers,    setTransfers]    = useState<Transfer[]>([]);
  const [userId,       setUserId]       = useState("");
  const [loading,      setLoading]      = useState(true);
  const [showAdd,      setShowAdd]      = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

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
  const cycleStartDay = profile.cycle_start_day ?? 20;
  const cycle    = getCycle(new Date(), cycleStartDay);
  const balances = computeBalances(accounts, transactions, transfers);
  const stats    = computeCycleStats(transactions, cycle);
  const breakdown = computeCategoryBreakdown(transactions, cycle);
  const trendData = computeTrendData(transactions, getLastNCycles(6, cycleStartDay));
  const total = accounts.reduce((s, a) => s + (balances[a.id] ?? 0), 0);

  return (
    <div className="flex min-h-screen flex-col bg-navy-900 pb-28 safe-top">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-6 pb-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-slate-700">Rs. Ledger</p>
          <h1 className="font-serif text-xl font-semibold text-slate-50">Dashboard</h1>
        </div>
        <button
          onClick={() => router.push("/settings")}
          className="rounded-xl border border-white/8 bg-navy-800 px-3 py-2 font-mono text-xs text-slate-600 hover:text-slate-400 transition-colors"
        >
          ⚙ Settings
        </button>
      </header>

      {/* Total pot */}
      <div className="mx-5 mb-4 rounded-2xl border border-neon-green/20 bg-neon-green/5 px-5 py-4">
        <p className="font-mono text-xs text-slate-600">Total · {accounts.length} account{accounts.length !== 1 ? "s" : ""}</p>
        <p className="font-serif text-3xl font-bold text-neon-green glow-green">{formatINR(total)}</p>
      </div>

      {/* Account cards — horizontal scroll */}
      <div className="mb-5 flex gap-3 overflow-x-auto px-5 pb-1">
        {accounts.map((acc) => (
          <div key={acc.id} className="flex min-w-[140px] shrink-0 flex-col gap-1.5 rounded-2xl border border-white/6 bg-navy-800 p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: acc.color, boxShadow: `0 0 6px ${acc.color}` }} />
              <span className="truncate font-mono text-xs text-slate-500">{acc.label}</span>
            </div>
            <p className="font-serif text-lg font-semibold text-slate-100">{formatINR(balances[acc.id] ?? 0, true)}</p>
          </div>
        ))}
      </div>

      {/* Cycle stats */}
      <div className="mb-5">
        <StatCards income={stats.income} expenses={stats.expenses} net={stats.net}
          goal={profile.monthly_goal} cycleLabel={cycle.label} />
      </div>

      {/* Charts */}
      <div className="mb-5"><TrendChart data={trendData} /></div>
      <div className="mb-5"><BreakdownChart data={breakdown} /></div>

      {/* Recent activity */}
      <div className="mb-5">
        <RecentActivity transactions={transactions} transfers={transfers} accounts={accounts} />
      </div>

      {/* Modals */}
      <AddEntryModal open={showAdd} onClose={() => setShowAdd(false)}
        accounts={accounts} balances={balances} userId={userId} onSaved={load} />
      <TransferModal open={showTransfer} onClose={() => setShowTransfer(false)}
        accounts={accounts} balances={balances} userId={userId} onSaved={load} />

      <BottomNav onAdd={() => setShowAdd(true)} onTransfer={() => setShowTransfer(true)} />
    </div>
  );
}
