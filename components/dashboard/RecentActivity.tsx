import { CATEGORIES } from "@/lib/constants";
import { formatINR, formatDate } from "@/lib/format";
import type { Transaction, Transfer, AccountConfig } from "@/lib/types";

interface Props {
  transactions: Transaction[];
  transfers: Transfer[];
  accounts: AccountConfig[];
}

type Item =
  | { kind: "tx"; data: Transaction; ts: string }
  | { kind: "tr"; data: Transfer; ts: string };

export default function RecentActivity({ transactions, transfers, accounts }: Props) {
  const accMap = Object.fromEntries(accounts.map((a) => [a.id, a]));

  const items: Item[] = [
    ...transactions.map((t) => ({ kind: "tx" as const, data: t, ts: t.date + t.created_at })),
    ...transfers.map((t) => ({ kind: "tr" as const, data: t, ts: t.date + t.created_at })),
  ]
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, 8);

  if (!items.length) return (
    <div className="mx-5 rounded-2xl border border-white/6 bg-navy-800 p-5 text-center">
      <p className="font-mono text-xs text-slate-700">No transactions yet</p>
    </div>
  );

  return (
    <div className="mx-5 rounded-2xl border border-white/6 bg-navy-800 overflow-hidden">
      <p className="px-4 pt-4 pb-2 font-mono text-xs uppercase tracking-widest text-slate-600">Recent Activity</p>
      <div className="divide-y divide-white/4">
        {items.map((item, i) => {
          if (item.kind === "tx") {
            const tx = item.data;
            const meta = CATEGORIES[tx.category];
            const acc = accMap[tx.account_id];
            const isIncome = meta?.type === "income";
            return (
              <div key={tx.id ?? i} className="flex items-center gap-3 px-4 py-3">
                <span className="text-base leading-none">{meta?.icon ?? "·"}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-200">{tx.note || meta?.label}</p>
                  <p className="font-mono text-xs text-slate-600">
                    {acc?.label} · {formatDate(tx.date)}
                  </p>
                </div>
                <span className={`font-mono text-sm font-medium ${isIncome ? "text-neon-green" : "text-neon-red"}`}>
                  {isIncome ? "+" : "−"}{formatINR(tx.amount, true)}
                </span>
              </div>
            );
          }
          const tr = item.data;
          const from = accMap[tr.from_account];
          const to   = accMap[tr.to_account];
          return (
            <div key={tr.id ?? i} className="flex items-center gap-3 px-4 py-3">
              <span className="text-base leading-none text-neon-purple">⇄</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-200">{from?.label} → {to?.label}</p>
                <p className="font-mono text-xs text-slate-600">{tr.note || "Transfer"} · {formatDate(tr.date)}</p>
              </div>
              <span className="font-mono text-sm font-medium text-neon-purple">
                {formatINR(tr.amount, true)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
