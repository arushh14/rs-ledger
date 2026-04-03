"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { getClient, upsertProfile } from "@/lib/supabase";
import type { OnboardingData, AppPurpose, AccountConfig } from "@/lib/types";
import { DEFAULT_ONBOARDING } from "@/lib/constants";
import { ACCOUNT_COLORS } from "@/lib/constants";
import StepWelcome  from "./StepWelcome";
import StepPurpose  from "./StepPurpose";
import StepAccounts from "./StepAccounts";
import StepGoal     from "./StepGoal";
import StepBalances from "./StepBalances";

// Steps: 0=welcome, 1=purpose, 2=accounts, 3=goal, 4=balances
const TOTAL_STEPS = 4; // progress dots exclude welcome

export default function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [data, setData] = useState<OnboardingData>({
    ...DEFAULT_ONBOARDING,
    accounts: [
      { id: "account_1", label: "", color: ACCOUNT_COLORS[0], startingBalance: 0 },
      { id: "account_2", label: "", color: ACCOUNT_COLORS[1], startingBalance: 0 },
    ],
  });

  function update<K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFinish() {
    setLoading(true);
    setSaveError("");
    try {
      const supabase = getClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/login"); return; }

      await upsertProfile({
        id: user.id,
        onboarding_done: true,
        purpose: data.purpose ?? "all",
        monthly_goal: data.monthlyGoal,
        accounts: data.accounts,
        cycle_start_day: data.cycleStartDay,
        currency: data.currency,
      });

      localStorage.setItem("rs_ledger_profile", JSON.stringify(data));
      router.push("/dashboard");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setLoading(false);
    }
  }

  const progressStep = step - 1; // -1 on welcome, 0-3 on content steps

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-900 px-5 py-12 safe-top safe-bottom">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-neon-blue/5 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-neon-purple/5 blur-3xl" />
      </div>

      {/* Progress dots — shown after welcome */}
      {step > 0 && (
        <div className="mb-10 flex items-center gap-2">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <div
              key={i}
              className={clsx(
                "rounded-full transition-all duration-300",
                i < progressStep
                  ? "h-1.5 w-4 bg-neon-blue"
                  : i === progressStep
                  ? "h-1.5 w-6 bg-neon-blue shadow-neon-blue"
                  : "h-1.5 w-1.5 bg-white/10"
              )}
            />
          ))}
        </div>
      )}

      {/* Content card */}
      <div className="relative w-full max-w-md">
        {step === 0 && <StepWelcome onNext={() => setStep(1)} />}

        {step === 1 && (
          <StepPurpose
            value={data.purpose}
            onChange={(v: AppPurpose) => update("purpose", v)}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <StepAccounts
            accounts={data.accounts}
            onChange={(v: AccountConfig[]) => update("accounts", v)}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && (
          <StepGoal
            goal={data.monthlyGoal}
            onChange={(v: number) => update("monthlyGoal", v)}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}

        {step === 4 && (
          <StepBalances
            accounts={data.accounts}
            onChange={(v: AccountConfig[]) => update("accounts", v)}
            onFinish={handleFinish}
            onBack={() => setStep(3)}
            loading={loading}
          />
        )}
      </div>

      {/* Save error */}
      {saveError && (
        <div className="mt-6 w-full max-w-md rounded-xl border border-neon-red/25 bg-neon-red/8 px-4 py-3">
          <p className="font-mono text-xs text-neon-red">{saveError}</p>
        </div>
      )}

      {/* Footer */}
      <p className="mt-10 font-mono text-xs text-slate-800">Rs. Ledger · private by design</p>
    </div>
  );
}
