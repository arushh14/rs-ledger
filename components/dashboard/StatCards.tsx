import { formatINR } from "@/lib/format";

interface Props {
  income: number;
  expenses: number;
  net: number;
  goal: number;
  cycleLabel: string;
}

export default function StatCards({ income, expenses, net, goal, cycleLabel }: Props) {
  const goalPct = goal > 0 ? Math.min(100, Math.round((net / goal) * 100)) : null;

  return (
    <div className="flex flex-col gap-3 px-5">
      {/* Cycle label */}
      <p className="font-mono text-xs text-slate-600">{cycleLabel}</p>

      <div className="grid grid-cols-3 gap-2">
        {/* Income */}
        <div className="rounded-2xl border border-neon-green/15 bg-neon-green/5 p-3">
          <p className="font-mono text-xs text-slate-600">Income</p>
          <p className="mt-1 font-serif text-base font-semibold text-neon-green">{formatINR(income, true)}</p>
        </div>

        {/* Expenses */}
        <div className="rounded-2xl border border-neon-red/15 bg-neon-red/5 p-3">
          <p className="font-mono text-xs text-slate-600">Spent</p>
          <p className="mt-1 font-serif text-base font-semibold text-neon-red">{formatINR(expenses, true)}</p>
        </div>

        {/* Net */}
        <div className={`rounded-2xl border p-3 ${net >= 0 ? "border-neon-blue/15 bg-neon-blue/5" : "border-neon-red/15 bg-neon-red/5"}`}>
          <p className="font-mono text-xs text-slate-600">Net</p>
          <p className={`mt-1 font-serif text-base font-semibold ${net >= 0 ? "text-neon-blue" : "text-neon-red"}`}>
            {net >= 0 ? "+" : ""}{formatINR(net, true)}
          </p>
        </div>
      </div>

      {/* Goal progress bar */}
      {goalPct !== null && (
        <div>
          <div className="mb-1 flex justify-between">
            <p className="font-mono text-xs text-slate-600">Savings goal</p>
            <p className="font-mono text-xs text-neon-green">{goalPct}%</p>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-neon-green transition-all duration-700"
              style={{ width: `${goalPct}%`, boxShadow: "0 0 8px rgba(0,255,136,0.5)" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
