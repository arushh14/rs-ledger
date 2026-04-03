"use client";
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer,
  Tooltip, CartesianGrid,
} from "recharts";

interface DataPoint { label: string; income: number; expenses: number; }

interface Props { data: DataPoint[]; }

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-navy-800 px-3 py-2 shadow-xl">
      <p className="mb-1 font-mono text-xs text-slate-500">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="font-mono text-xs" style={{ color: p.name === "income" ? "#00ff88" : "#ff4d6d" }}>
          {p.name}: Rs. {p.value.toLocaleString("en-IN")}
        </p>
      ))}
    </div>
  );
}

export default function TrendChart({ data }: Props) {
  if (!data.length) return (
    <div className="mx-5 flex h-32 items-center justify-center rounded-2xl border border-white/6 bg-navy-800">
      <p className="font-mono text-xs text-slate-700">No data yet</p>
    </div>
  );

  return (
    <div className="mx-5 rounded-2xl border border-white/6 bg-navy-800 px-2 pt-4 pb-2">
      <p className="mb-3 px-2 font-mono text-xs uppercase tracking-widest text-slate-600">6-Cycle Trend</p>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00ff88" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gExpenses" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff4d6d" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#ff4d6d" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#475569", fontSize: 10, fontFamily: "var(--font-jetbrains)" }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="income"   stroke="#00ff88" strokeWidth={1.5} fill="url(#gIncome)"   dot={false} />
          <Area type="monotone" dataKey="expenses" stroke="#ff4d6d" strokeWidth={1.5} fill="url(#gExpenses)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
