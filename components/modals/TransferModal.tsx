"use client";
import { useState } from "react";
import clsx from "clsx";
import { addTransfer } from "@/lib/supabase";
import { formatINR } from "@/lib/format";
import type { AccountConfig } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  accounts: AccountConfig[];
  balances: Record<string, number>;
  userId: string;
  onSaved: () => void;
}

const today = () => new Date().toISOString().split("T")[0];

export default function TransferModal({ open, onClose, accounts, balances, userId, onSaved }: Props) {
  const [fromId, setFromId] = useState(accounts[0]?.id ?? "");
  const [toId, setToId] = useState(accounts[1]?.id ?? accounts[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setAmount(""); setDate(today()); setNote(""); setError("");
  }

  async function handleSave() {
    if (fromId === toId) { setError("From and To accounts must be different"); return; }
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError("Enter a valid amount"); return; }
    setSaving(true); setError("");
    const { error: err } = await addTransfer({
      user_id: userId, amount: amt,
      from_account: fromId, to_account: toId,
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
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/10" />
        <h2 className="mb-5 font-serif text-lg font-semibold text-slate-50">Transfer</h2>

        {/* From / To */}
        <div className="mb-4 grid grid-cols-2 gap-3">
          {[{ label: "From", value: fromId, set: setFromId }, { label: "To", value: toId, set: setToId }].map(({ label, value, set }) => (
            <div key={label}>
              <p className="mb-1.5 font-mono text-xs uppercase tracking-widest text-slate-500">{label}</p>
              <div className="flex flex-col gap-1.5">
                {accounts.map((acc) => (
                  <button key={acc.id} onClick={() => set(acc.id)}
                    className={clsx(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-all active:scale-[0.98]",
                      value === acc.id ? "border-neon-purple/40 bg-neon-purple/10" : "border-white/6 bg-navy-900 hover:border-white/12"
                    )}
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: acc.color }} />
                    <div className="min-w-0">
                      <p className={clsx("truncate text-xs font-medium", value === acc.id ? "text-slate-100" : "text-slate-400")}>
                        {acc.label}
                      </p>
                      <p className="font-mono text-xs text-slate-600">{formatINR(balances[acc.id] ?? 0, true)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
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
          <input type="text" placeholder="Reason for transfer" value={note}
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
            className="flex-[2] rounded-xl border border-neon-purple/30 bg-neon-purple/10 py-3.5 text-sm font-medium text-neon-purple hover:bg-neon-purple/20 hover:shadow-neon-purple disabled:opacity-30 active:scale-95">
            {saving ? "Saving…" : "Transfer →"}
          </button>
        </div>
      </div>
    </div>
  );
}
