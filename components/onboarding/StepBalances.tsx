"use client";
import { useState } from "react";
import type { AccountConfig } from "@/lib/types";
import { formatINR } from "@/lib/format";

interface Props {
  accounts: AccountConfig[];
  onChange: (accounts: AccountConfig[]) => void;
  onFinish: () => void;
  onBack: () => void;
  loading?: boolean;
}

export default function StepBalances({ accounts, onChange, onFinish, onBack, loading }: Props) {
  const [raws, setRaws] = useState<string[]>(
    accounts.map((a) => (a.startingBalance > 0 ? String(a.startingBalance) : ""))
  );

  function handleChange(idx: number, v: string) {
    const digits = v.replace(/[^0-9.]/g, "");
    const next = [...raws];
    next[idx] = digits;
    setRaws(next);
    const updated = accounts.map((a, i) => ({
      ...a,
      startingBalance: i === idx ? (parseFloat(digits) || 0) : a.startingBalance,
    }));
    onChange(updated);
  }

  const total = accounts.reduce((s, a) => s + a.startingBalance, 0);

  return (
    <div className="flex w-full flex-col gap-6 animate-slide-up">
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs uppercase tracking-widest text-neon-blue/70">
          04 / Balances
        </p>
        <h2 className="font-serif text-2xl font-semibold text-slate-50">
          What are your current balances?
        </h2>
        <p className="text-sm text-slate-500">
          Enter today&apos;s balance for each account. Set to 0 if unsure — you can adjust later.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {accounts.map((acc, i) => (
          <div key={acc.id} className="flex flex-col gap-1.5">
            <label className="flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: acc.color, boxShadow: `0 0 6px ${acc.color}` }}
              />
              <span className="font-mono text-xs uppercase tracking-widest text-slate-500">
                {acc.label}
              </span>
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 font-mono text-sm text-slate-500 select-none">Rs.</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={raws[i] ?? ""}
                onChange={(e) => handleChange(i, e.target.value)}
                className="neon-input w-full rounded-xl border border-white/8 bg-navy-800 py-3 pl-12 pr-4 font-mono text-base text-slate-100 placeholder-slate-700 transition-all duration-200"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Total pot */}
      {total > 0 && (
        <div className="rounded-xl border border-neon-green/20 bg-neon-green/5 p-4">
          <p className="font-mono text-xs text-slate-500">Total across all accounts</p>
          <p className="font-serif text-2xl font-semibold text-neon-green glow-green">
            {formatINR(total)}
          </p>
        </div>
      )}

      <div className="flex gap-3 mt-2">
        <button onClick={onBack} disabled={loading} className="flex-1 rounded-xl border border-white/8 bg-transparent py-3.5 text-sm text-slate-400 transition-all hover:border-white/16 active:scale-95 disabled:opacity-30">
          ← Back
        </button>
        <button
          onClick={onFinish}
          disabled={loading}
          className="flex-[2] rounded-xl border border-neon-green/40 bg-neon-green/10 py-3.5 text-sm font-medium text-neon-green transition-all duration-200 hover:border-neon-green/70 hover:bg-neon-green/15 hover:shadow-neon-green disabled:cursor-not-allowed disabled:opacity-30 active:scale-95"
        >
          {loading ? "Setting up…" : "Launch Rs. Ledger →"}
        </button>
      </div>
    </div>
  );
}
