"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { getClient, getProfile, upsertProfile } from "@/lib/supabase";
import { formatINR } from "@/lib/format";
import { ACCOUNT_COLORS } from "@/lib/constants";
import type { Profile, AccountConfig } from "@/lib/types";

type AccountDraft = AccountConfig & { balanceRaw: string };

const CYCLE_DAYS = [1, 5, 10, 15, 20, 25];

export default function SettingsPage() {
  const router = useRouter();
  const [profile,       setProfile]       = useState<Profile | null>(null);
  const [userId,        setUserId]        = useState("");
  const [accounts,      setAccounts]      = useState<AccountDraft[]>([]);
  const [goal,          setGoal]          = useState("");
  const [cycleStartDay, setCycleStartDay] = useState(20);
  const [saving,        setSaving]        = useState(false);
  const [saved,         setSaved]         = useState(false);
  const [error,         setError]         = useState("");

  const load = useCallback(async () => {
    const supabase = getClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.replace("/login"); return; }
    setUserId(user.id);
    const p = await getProfile(user.id);
    if (!p) { router.replace("/onboarding"); return; }
    setProfile(p);
    setAccounts(
      (p.accounts as AccountConfig[]).map((a) => ({
        ...a, balanceRaw: a.startingBalance > 0 ? String(a.startingBalance) : "",
      }))
    );
    setGoal(p.monthly_goal > 0 ? String(p.monthly_goal) : "");
    setCycleStartDay(p.cycle_start_day ?? 20);
  }, [router]);

  useEffect(() => { load(); }, [load]);

  function updateAccount(idx: number, key: keyof AccountDraft, val: string) {
    setAccounts((prev) =>
      prev.map((a, i) => {
        if (i !== idx) return a;
        if (key === "balanceRaw") return { ...a, balanceRaw: val, startingBalance: parseFloat(val) || 0 };
        if (key === "label") return { ...a, label: val, id: val.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "").slice(0, 20) || a.id };
        return { ...a, [key]: val };
      })
    );
  }

  async function handleSave() {
    setSaving(true); setSaved(false); setError("");
    try {
      await upsertProfile({
        id: userId,
        accounts: accounts.map(({ balanceRaw: _, ...a }) => a),
        monthly_goal: parseFloat(goal) || 0,
        cycle_start_day: cycleStartDay,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await getClient().auth.signOut();
    router.replace("/login");
  }

  async function handleReset() {
    if (!confirm("This will clear your setup and restart onboarding. Your transaction history is kept. Continue?")) return;
    await upsertProfile({ id: userId, onboarding_done: false });
    router.replace("/onboarding");
  }

  if (!profile) return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neon-blue/30 border-t-neon-blue" />
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-navy-900 safe-top">
      {/* Header */}
      <header className="flex items-center gap-3 px-5 pt-6 pb-4">
        <button onClick={() => router.back()} className="rounded-xl border border-white/8 bg-navy-800 px-3 py-2 font-mono text-xs text-slate-500 hover:text-slate-300 transition-colors">
          ← Back
        </button>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-slate-700">Rs. Ledger</p>
          <h1 className="font-serif text-xl font-semibold text-slate-50">Settings</h1>
        </div>
      </header>

      <div className="flex flex-col gap-6 px-5 pb-16">

        {/* Accounts */}
        <section>
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-slate-500">Accounts</p>
          <div className="flex flex-col gap-3">
            {accounts.map((acc, i) => (
              <div key={i} className="rounded-2xl border border-white/6 bg-navy-800 p-4 flex flex-col gap-3">
                {/* Color + Name */}
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: acc.color, boxShadow: `0 0 8px ${acc.color}80` }} />
                  <input
                    value={acc.label}
                    onChange={(e) => updateAccount(i, "label", e.target.value)}
                    placeholder={`Account ${i + 1}`}
                    maxLength={30}
                    className="neon-input flex-1 rounded-xl border border-white/8 bg-navy-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-600"
                  />
                </div>
                {/* Starting balance */}
                <div>
                  <p className="mb-1 font-mono text-xs text-slate-600">Starting balance</p>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500">Rs.</span>
                    <input
                      type="number" inputMode="numeric"
                      value={acc.balanceRaw}
                      onChange={(e) => updateAccount(i, "balanceRaw", e.target.value)}
                      placeholder="0"
                      className="neon-input w-full rounded-xl border border-white/8 bg-navy-900 py-2 pl-10 pr-3 font-mono text-sm text-slate-100 placeholder-slate-600"
                    />
                  </div>
                </div>
                {/* Color picker */}
                <div className="flex gap-2">
                  {ACCOUNT_COLORS.map((c) => (
                    <button key={c} onClick={() => updateAccount(i, "color", c)}
                      className={clsx("h-5 w-5 rounded-full transition-transform active:scale-90", acc.color === c ? "ring-2 ring-white/40 scale-110" : "")}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Monthly goal */}
        <section>
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-slate-500">Monthly Savings Goal</p>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm text-slate-500">Rs.</span>
            <input
              type="number" inputMode="numeric"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="0 — no goal set"
              className="neon-input w-full rounded-xl border border-white/8 bg-navy-800 py-3 pl-12 pr-4 font-mono text-base text-slate-100 placeholder-slate-600"
            />
          </div>
          {goal && parseFloat(goal) > 0 && (
            <p className="mt-1.5 font-mono text-xs text-neon-green/70">Target: {formatINR(parseFloat(goal))} / cycle</p>
          )}
        </section>

        {/* Cycle start day */}
        <section>
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-slate-500">Billing Cycle Starts On</p>
          <div className="flex flex-wrap gap-2">
            {CYCLE_DAYS.map((d) => (
              <button key={d} onClick={() => setCycleStartDay(d)}
                className={clsx(
                  "rounded-xl border px-4 py-2 font-mono text-sm transition-all active:scale-95",
                  cycleStartDay === d
                    ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue shadow-neon-blue"
                    : "border-white/8 bg-navy-800 text-slate-500 hover:border-white/16"
                )}
              >
                {d === 1 ? "1st" : d === 5 ? "5th" : d === 10 ? "10th" : d === 15 ? "15th" : d === 20 ? "20th" : "25th"}
              </button>
            ))}
          </div>
          <p className="mt-2 font-mono text-xs text-slate-600">
            Your cycle runs from the {cycleStartDay}{cycleStartDay === 1 ? "st" : cycleStartDay === 2 ? "nd" : cycleStartDay === 3 ? "rd" : "th"} of each month
          </p>
        </section>

        {/* Save */}
        {error && <p className="font-mono text-xs text-neon-red">{error}</p>}
        <button onClick={handleSave} disabled={saving}
          className="w-full rounded-xl border border-neon-blue/30 bg-neon-blue/10 py-4 text-sm font-medium text-neon-blue transition-all hover:bg-neon-blue/20 hover:shadow-neon-blue disabled:opacity-30 active:scale-95">
          {saving ? "Saving…" : saved ? "✓ Saved" : "Save Changes"}
        </button>

        {/* Danger zone */}
        <section className="rounded-2xl border border-neon-red/15 bg-neon-red/5 p-4">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-neon-red/60">Danger Zone</p>
          <div className="flex flex-col gap-2">
            <button onClick={handleSignOut}
              className="w-full rounded-xl border border-white/8 py-3 text-sm text-slate-400 transition-all hover:border-white/16 active:scale-95">
              Sign out
            </button>
            <button onClick={handleReset}
              className="w-full rounded-xl border border-neon-red/25 bg-neon-red/5 py-3 text-sm text-neon-red transition-all hover:bg-neon-red/10 active:scale-95">
              Re-run onboarding
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}
