"use client";
import { useState } from "react";
import clsx from "clsx";
import { formatINR } from "@/lib/format";

interface Props {
  goal: number;
  onChange: (v: number) => void;
  onNext: () => void;
  onBack: () => void;
}

const QUICK_GOALS = [5000, 10000, 25000, 50000];

export default function StepGoal({ goal, onChange, onNext, onBack }: Props) {
  const [raw, setRaw] = useState(goal > 0 ? String(goal) : "");

  function handleInput(v: string) {
    const digits = v.replace(/[^0-9]/g, "");
    setRaw(digits);
    onChange(digits ? parseInt(digits, 10) : 0);
  }

  const canSkip = true; // goal is optional

  return (
    <div className="flex w-full flex-col gap-6 animate-slide-up">
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs uppercase tracking-widest text-neon-blue/70">
          03 / Goal
        </p>
        <h2 className="font-serif text-2xl font-semibold text-slate-50">
          Set a monthly savings target
        </h2>
        <p className="text-sm text-slate-500">
          We&apos;ll show your progress each cycle. You can skip this and set it later.
        </p>
      </div>

      {/* Amount input */}
      <div className="relative flex items-center">
        <span className="absolute left-4 font-mono text-sm text-slate-500 select-none">Rs.</span>
        <input
          type="number"
          inputMode="numeric"
          placeholder="0"
          value={raw}
          onChange={(e) => handleInput(e.target.value)}
          className="neon-input w-full rounded-xl border border-white/8 bg-navy-800 py-4 pl-12 pr-4 font-mono text-xl text-slate-100 placeholder-slate-700 transition-all duration-200"
        />
      </div>

      {goal > 0 && (
        <p className="font-mono text-xs text-neon-green/70 glow-green">
          Target: {formatINR(goal)} / cycle
        </p>
      )}

      {/* Quick pick */}
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-slate-600">Quick pick</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_GOALS.map((q) => (
            <button
              key={q}
              onClick={() => { setRaw(String(q)); onChange(q); }}
              className={clsx(
                "rounded-lg border px-3 py-1.5 font-mono text-xs transition-all active:scale-95",
                goal === q
                  ? "border-neon-green/50 bg-neon-green/10 text-neon-green"
                  : "border-white/8 bg-navy-800 text-slate-500 hover:border-white/16"
              )}
            >
              {formatINR(q)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 mt-2">
        <button onClick={onBack} className="flex-1 rounded-xl border border-white/8 bg-transparent py-3.5 text-sm text-slate-400 transition-all hover:border-white/16 active:scale-95">
          ← Back
        </button>
        <button
          onClick={onNext}
          className="flex-[2] rounded-xl border border-neon-blue/30 bg-neon-blue/8 py-3.5 text-sm font-medium text-neon-blue transition-all duration-200 hover:border-neon-blue/60 hover:bg-neon-blue/15 hover:shadow-neon-blue active:scale-95"
        >
          {canSkip && !goal ? "Skip →" : "Continue →"}
        </button>
      </div>
    </div>
  );
}
