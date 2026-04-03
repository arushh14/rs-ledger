"use client";
import clsx from "clsx";
import { useState } from "react";
import { ACCOUNT_COLORS } from "@/lib/constants";
import type { AccountConfig } from "@/lib/types";

interface Props {
  accounts: AccountConfig[];
  onChange: (accounts: AccountConfig[]) => void;
  onNext: () => void;
  onBack: () => void;
}

const COUNT_OPTIONS = [1, 2, 3, 4, 5];

function slugify(s: string) {
  return s.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, 20) || "account";
}

export default function StepAccounts({ accounts, onChange, onNext, onBack }: Props) {
  const [count, setCount] = useState(accounts.length || 2);

  function handleCountChange(n: number) {
    setCount(n);
    const next: AccountConfig[] = Array.from({ length: n }, (_, i) => ({
      id: accounts[i]?.id ?? `account_${i + 1}`,
      label: accounts[i]?.label ?? "",
      color: ACCOUNT_COLORS[i % ACCOUNT_COLORS.length],
      startingBalance: accounts[i]?.startingBalance ?? 0,
    }));
    onChange(next);
  }

  function handleLabelChange(idx: number, label: string) {
    const next = accounts.map((a, i) =>
      i === idx ? { ...a, id: slugify(label) || `account_${idx + 1}`, label } : a
    );
    onChange(next);
  }

  const allFilled = accounts.length === count && accounts.every((a) => a.label.trim().length > 0);

  return (
    <div className="flex w-full flex-col gap-6 animate-slide-up">
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs uppercase tracking-widest text-neon-blue/70">
          02 / Accounts
        </p>
        <h2 className="font-serif text-2xl font-semibold text-slate-50">
          How many bank accounts do you manage?
        </h2>
        <p className="text-sm text-slate-500">We&apos;ll track balances across all of them.</p>
      </div>

      {/* Count picker */}
      <div className="flex gap-2">
        {COUNT_OPTIONS.map((n) => (
          <button
            key={n}
            onClick={() => handleCountChange(n)}
            className={clsx(
              "flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-medium transition-all duration-150 active:scale-90",
              count === n
                ? "border-neon-green/60 bg-neon-green/10 text-neon-green shadow-neon-green"
                : "border-white/8 bg-navy-800 text-slate-400 hover:border-white/16"
            )}
          >
            {n}
          </button>
        ))}
      </div>

      {/* Name inputs */}
      <div className="flex flex-col gap-3">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: ACCOUNT_COLORS[i % ACCOUNT_COLORS.length], boxShadow: `0 0 8px ${ACCOUNT_COLORS[i % ACCOUNT_COLORS.length]}80` }}
            />
            <input
              type="text"
              placeholder={`Account ${i + 1} name, e.g. "HDFC Salary"`}
              value={accounts[i]?.label ?? ""}
              onChange={(e) => handleLabelChange(i, e.target.value)}
              maxLength={30}
              className="neon-input w-full rounded-xl border border-white/8 bg-navy-800 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 transition-all duration-200"
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-2">
        <button onClick={onBack} className="flex-1 rounded-xl border border-white/8 bg-transparent py-3.5 text-sm text-slate-400 transition-all hover:border-white/16 active:scale-95">
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={!allFilled}
          className="flex-[2] rounded-xl border border-neon-blue/30 bg-neon-blue/8 py-3.5 text-sm font-medium text-neon-blue transition-all duration-200 hover:border-neon-blue/60 hover:bg-neon-blue/15 hover:shadow-neon-blue disabled:cursor-not-allowed disabled:opacity-30 active:scale-95"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
