import type { AccountConfig, Transaction, Transfer } from "./types";
import { CATEGORIES } from "./constants";
import type { Cycle } from "./cycle";

export function computeBalances(
  accounts: AccountConfig[],
  transactions: Transaction[],
  transfers: Transfer[]
): Record<string, number> {
  const bal: Record<string, number> = {};
  for (const acc of accounts) bal[acc.id] = acc.startingBalance;
  for (const tx of transactions) {
    if (!(tx.account_id in bal)) continue;
    CATEGORIES[tx.category]?.type === "income"
      ? (bal[tx.account_id] += tx.amount)
      : (bal[tx.account_id] -= tx.amount);
  }
  for (const tr of transfers) {
    if (tr.from_account in bal) bal[tr.from_account] -= tr.amount;
    if (tr.to_account in bal)   bal[tr.to_account]   += tr.amount;
  }
  return bal;
}

export function computeCycleStats(transactions: Transaction[], cycle: Cycle) {
  let income = 0, expenses = 0;
  for (const tx of transactions) {
    const d = new Date(tx.date);
    if (d < cycle.start || d > cycle.end) continue;
    const meta = CATEGORIES[tx.category];
    if (!meta) continue;
    meta.type === "income" ? (income += tx.amount) : (expenses += tx.amount);
  }
  return { income, expenses, net: income - expenses };
}

export function computeCategoryBreakdown(transactions: Transaction[], cycle: Cycle) {
  const totals: Record<string, number> = {};
  for (const tx of transactions) {
    const d = new Date(tx.date);
    if (d < cycle.start || d > cycle.end) continue;
    const meta = CATEGORIES[tx.category];
    if (!meta || meta.type === "income") continue;
    totals[tx.category] = (totals[tx.category] ?? 0) + tx.amount;
  }
  return Object.entries(totals)
    .map(([cat, amount]) => ({
      category: cat,
      amount,
      color: CATEGORIES[cat]?.color ?? "#94a3b8",
      label: CATEGORIES[cat]?.label ?? cat,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function computeTrendData(transactions: Transaction[], cycles: Cycle[]) {
  return [...cycles].reverse().map((cycle) => {
    const { income, expenses } = computeCycleStats(transactions, cycle);
    // Short label e.g. "Mar 20"
    const label = cycle.start.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return { label, income, expenses };
  });
}
