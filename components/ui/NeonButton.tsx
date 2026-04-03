"use client";
import clsx from "clsx";

type Variant = "primary" | "ghost" | "danger";

interface Props {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit";
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-neon-blue/10 border border-neon-blue/40 text-neon-blue hover:bg-neon-blue/20 hover:shadow-neon-blue active:scale-95",
  ghost:
    "bg-transparent border border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200 active:scale-95",
  danger:
    "bg-neon-red/10 border border-neon-red/40 text-neon-red hover:bg-neon-red/20 hover:shadow-neon-red active:scale-95",
};

export default function NeonButton({
  children,
  onClick,
  disabled,
  variant = "primary",
  className,
  type = "button",
  fullWidth,
}: Props) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3",
        "font-sans text-sm font-medium tracking-wide transition-all duration-200",
        "disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100",
        variants[variant],
        fullWidth && "w-full",
        className
      )}
    >
      {children}
    </button>
  );
}
