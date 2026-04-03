"use client";
import clsx from "clsx";
import { PURPOSE_OPTIONS } from "@/lib/constants";
import type { AppPurpose } from "@/lib/types";

interface Props {
  value: AppPurpose | null;
  onChange: (v: AppPurpose) => void;
  onNext: () => void;
}

export default function StepPurpose({ value, onChange, onNext }: Props) {
  return (
    <div className="flex w-full flex-col gap-6 animate-slide-up">
      <div className="flex flex-col gap-1.5">
        <p className="font-mono text-xs uppercase tracking-widest text-neon-blue/70">
          01 / Purpose
        </p>
        <h2 className="font-serif text-2xl font-semibold text-slate-50">
          What&apos;s your main goal?
        </h2>
        <p className="text-sm text-slate-500">Choose what matters most to you right now.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PURPOSE_OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onChange(opt.id as AppPurpose)}
              className={clsx(
                "flex flex-col gap-1 rounded-xl border p-4 text-left transition-all duration-200 active:scale-[0.98]",
                active
                  ? "border-neon-blue/60 bg-neon-blue/10 shadow-neon-blue"
                  : "border-white/6 bg-navy-800 hover:border-white/12"
              )}
            >
              <span className={clsx("text-lg", active ? "text-neon-blue" : "text-slate-500")}>
                {opt.icon}
              </span>
              <span className={clsx("text-sm font-medium", active ? "text-slate-50" : "text-slate-300")}>
                {opt.label}
              </span>
              <span className="text-xs text-slate-600">{opt.desc}</span>
            </button>
          );
        })}
      </div>

      <button
        onClick={onNext}
        disabled={!value}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-neon-blue/30 bg-neon-blue/8 py-3.5 text-sm font-medium text-neon-blue transition-all duration-200 hover:border-neon-blue/60 hover:bg-neon-blue/15 hover:shadow-neon-blue disabled:cursor-not-allowed disabled:opacity-30 active:scale-95"
      >
        Continue →
      </button>
    </div>
  );
}
