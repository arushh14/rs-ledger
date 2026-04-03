"use client";

interface Props {
  onNext: () => void;
}

export default function StepWelcome({ onNext }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 text-center animate-fade-up">
      {/* Logo mark */}
      <div className="relative flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 rounded-2xl bg-neon-blue/10 animate-pulse-neon" />
        <span className="relative font-serif text-4xl font-bold text-neon-blue glow-blue">
          ₹
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-slate-50">
          Rs. Ledger
        </h1>
        <p className="max-w-xs text-sm leading-relaxed text-slate-500">
          Your personal finance layer — minimal, precise, and built around how
          you actually spend.
        </p>
      </div>

      <button
        onClick={onNext}
        className="group relative mt-4 flex items-center gap-2 rounded-xl border border-neon-blue/30 bg-neon-blue/8 px-8 py-3.5 text-sm font-medium text-neon-blue transition-all duration-300 hover:border-neon-blue/60 hover:bg-neon-blue/15 hover:shadow-neon-blue active:scale-95"
      >
        Get started
        <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
      </button>

      <p className="font-mono text-xs text-slate-700">Takes about 60 seconds</p>
    </div>
  );
}
