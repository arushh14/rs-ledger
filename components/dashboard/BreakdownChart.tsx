"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { formatINR } from "@/lib/format";

interface Slice { category: string; amount: number; color: string; label: string; }
interface Props { data: Slice[]; }

export default function BreakdownChart({ data }: Props) {
  if (!data.length) return (
    <div className="mx-5 flex h-32 items-center justify-center rounded-2xl border border-white/6 bg-navy-800">
      <p className="font-mono text-xs text-slate-700">No spending this cycle</p>
    </div>
  );

  const total = data.reduce((s, d) => s + d.amount, 0);

  return (
    <div className="mx-5 rounded-2xl border border-white/6 bg-navy-800 p-4">
      <p className="mb-3 font-mono text-xs uppercase tracking-widest text-slate-600">Spending Breakdown</p>
      <div className="flex items-center gap-4">
        {/* Donut */}
        <div className="shrink-0">
          <ResponsiveContainer width={120} height={120}>
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={36} outerRadius={52}
                dataKey="amount" strokeWidth={0} paddingAngle={2}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.color} style={{ filter: `drop-shadow(0 0 4px ${d.color}60)` }} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => formatINR(v)}
                contentStyle={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, fontFamily: "var(--font-jetbrains)", fontSize: 11 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 min-w-0">
          {data.map((d) => (
            <div key={d.category} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="truncate font-mono text-xs text-slate-400">{d.label.split(" ")[0]}</span>
              </div>
              <span className="font-mono text-xs text-slate-300 shrink-0">
                {Math.round((d.amount / total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
