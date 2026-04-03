"use client";
import { useState } from "react";
import { CATEGORIES } from "@/lib/constants";
import { formatINR, formatDate } from "@/lib/format";
import type { Transaction, AccountConfig } from "@/lib/types";

interface Props {
  tx: Transaction;
  accounts: AccountConfig[];
  onDelete: () => void;
}

export default function TxnRow({ tx, accounts, onDelete }: Props) {
  const [confirm, setConfirm] = useState(false);
  const meta = CATEGORIES[tx.category];
  const acc  = accounts.find((a) => a.id === tx.account_id);
  const isIncome = meta?.type === "income";

  if (confirm) {
    return (
      <div className="flex items-center justify-between px-4 py-3 bg-neon-red/5">
        <p className="text-sm text-slate-300">Delete this entry?</p>
        <div className="flex gap-2">
          <button onClick={() => setConfirm(false)} className="rounded-lg border border-white/10 px-3 py-1.5 font-mono text-xs text-slate-400">Keep</button>
          <button onClick={onDelete} className="rounded-lg border border-neon-red/40 bg-neon-red/10 px-3 py-1.5 font-mono text-xs text-neon-red">Delete</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 active:bg-white/2">
      <span className="text-base leading-none">{meta?.icon ?? "·"}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-slate-200">{tx.note || meta?.label}</p>
        <p className="font-mono text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: acc?.color ?? "#475569" }} />
            {acc?.label}
          </span>
          {" · "}{formatDate(tx.date)}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className={`font-mono text-sm font-medium ${isIncome ? "text-neon-green" : "text-neon-red"}`}>
          {isIncome ? "+" : "−"}{formatINR(tx.amount, true)}
        </span>
        <button onClick={() => setConfirm(true)} className="rounded-lg p-1.5 text-slate-700 hover:text-neon-red transition-colors">
          ✕
        </button>
      </div>
    </div>
  );
}
