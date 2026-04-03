"use client";
import { useState } from "react";
import clsx from "clsx";
import { CATEGORIES } from "@/lib/constants";
import { addTransaction } from "@/lib/supabase";
import { formatINR } from "@/lib/format";
import type { AccountConfig, CategoryKey } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  accounts: AccountConfig[];
  balances: Record<string, number>;
  userId: string;
  onSaved: () => void;
}

const today = () => new Date().toISOString().split("T")[0];

export default function AddEntryModal({ open, onClose, accounts, balances, userId, onSaved }: Props) {
  const [category, setCategory] = useState<CategoryKey>("food");
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setCategory("food"); setAccountId(accounts[0]?.id ?? "");
    setAmount(""); setDate(today()); setNote(""); setError("");
  }

  async function handleSave() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError("Enter a valid amount"); return; }
    if (!accountId) { setError("Select an account"); return; }
    setSaving(true); setError("");
    const { error: err } = await addTransaction({
      user_id: userId, amount: amt, category, account_id: accountId,
      note: note.trim(), date,
    });
    setSaving(false);
    if (err) { setError(err.message); return; }
    reset(); onSaved(); onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-t-3xl border-t border-white/8 bg-navy-800 px-5 pt-5 pb-8 safe-bottom animate-slide-up">
        {/* Handle */}
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/10" />
        <h2 className="mb-5 font-serif text-lg font-semibold text-slate-50">Add Entry</h2>

        {/* Category */}
        <div className="mb-4">
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-slate-500">Category</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(CATEGORIES).map(([key, meta]) => (
              <button key={key} onClick={() => setCategory(key as CategoryKey)}
                className={clsx(
                  "rounded-xl border px-3 py-1.5 font-mono text-xs transition-all active:scale-95",
                  category === key
                    ? "border-transparent text-navy-900 font-semibold"
                    : "border-white/8 bg-navy-900 text-slate-500 hover:border-white/16"
                )}
                style={category === key ? { backgroundColor: meta.color } : {}}
              >
                {meta.icon} {meta.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Account */}
        <div className="mb-4">
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-slate-500">Account</p>
          <div className="flex flex-col gap-2">
            {accounts.map((acc) => (
              <button key={acc.id} onClick={() => setAccountId(acc.id)}
                className={clsx(
                  "flex items-center justify-between rounded-xl border px-4 py-3 transition-all active:scale-[0.98]",
                  accountId === acc.id ? "border-white/20 bg-navy-700" : "border-white/6 bg-navy-900 hover:border-white/12"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: acc.color }} />
                  <span className="text-sm text-slate-200">{acc.label}</span>
                </div>
                <span className="font-mono text-xs text-slate-500">{formatINR(balances[acc.id] ?? 0)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Amount + Date */}
        <div className="mb-4 flex gap-3">
          <div className="flex-[2]">
            <p className="mb-1.5 font-mono text-xs uppercase tracking-widest text-slate-500">Amount</p>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">Rs.</span>
              <input type="number" inputMode="numeric" placeholder="0" value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="neon-input w-full rounded-xl border border-white/8 bg-navy-900 py-3 pl-11 pr-3 font-mono text-base text-slate-100 placeholder-slate-700"
              />
            </div>
          </div>
          <div className="flex-1">
            <p className="mb-1.5 font-mono text-xs uppercase tracking-widest text-slate-500">Date</p>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="neon-input w-full rounded-xl border border-white/8 bg-navy-900 px-3 py-3 font-mono text-sm text-slate-100"
            />
          </div>
        </div>

        {/* Note */}
        <div className="mb-5">
          <p className="mb-1.5 font-mono text-xs uppercase tracking-widest text-slate-500">Note (optional)</p>
          <input type="text" placeholder="What was this for?" value={note}
            onChange={(e) => setNote(e.target.value)} maxLength={80}
            className="neon-input w-full rounded-xl border border-white/8 bg-navy-900 px-4 py-3 text-sm text-slate-100 placeholder-slate-700"
          />
        </div>

        {error && <p className="mb-3 font-mono text-xs text-neon-red">{error}</p>}

        <div className="flex gap-3">
          <button onClick={() => { reset(); onClose(); }}
            className="flex-1 rounded-xl border border-white/8 py-3.5 text-sm text-slate-400 hover:border-white/16 active:scale-95">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-[2] rounded-xl border border-neon-blue/30 bg-neon-blue/10 py-3.5 text-sm font-medium text-neon-blue hover:bg-neon-blue/20 hover:shadow-neon-blue disabled:opacity-30 active:scale-95">
            {saving ? "Saving…" : "Save Entry"}
          </button>
        </div>
      </div>
    </div>
  );
}
