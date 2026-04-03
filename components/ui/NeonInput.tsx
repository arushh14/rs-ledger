"use client";
import clsx from "clsx";

interface Props {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  prefix?: string;
  type?: string;
  className?: string;
  autoFocus?: boolean;
  maxLength?: number;
}

export default function NeonInput({
  label,
  value,
  onChange,
  placeholder,
  prefix,
  type = "text",
  className,
  autoFocus,
  maxLength,
}: Props) {
  return (
    <div className={clsx("flex flex-col gap-1.5", className)}>
      {label && (
        <label className="font-mono text-xs text-slate-500 uppercase tracking-widest">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3.5 font-mono text-sm text-slate-500 select-none">
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          maxLength={maxLength}
          className={clsx(
            "neon-input w-full rounded-xl border border-white/8 bg-navy-800",
            "py-3 text-sm text-slate-100 placeholder-slate-600",
            "transition-all duration-200",
            prefix ? "pl-9 pr-4" : "px-4"
          )}
        />
      </div>
    </div>
  );
}
