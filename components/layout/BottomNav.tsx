"use client";
import clsx from "clsx";
import { usePathname, useRouter } from "next/navigation";

interface Props {
  onAdd: () => void;
  onTransfer: () => void;
}

export default function BottomNav({ onAdd, onTransfer }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 safe-bottom">
      <div className="mx-auto flex max-w-md items-center justify-around border-t border-white/6 bg-navy-900/95 px-2 pt-3 pb-5 backdrop-blur-md">

        {/* Home */}
        <button
          onClick={() => router.push("/dashboard")}
          className={clsx(
            "flex flex-col items-center gap-1 px-4 py-1 font-mono text-xs transition-colors",
            pathname === "/dashboard" ? "text-neon-blue" : "text-slate-600 hover:text-slate-400"
          )}
        >
          <span className="text-lg leading-none">◎</span>
          <span>Home</span>
        </button>

        {/* Add Entry */}
        <button
          onClick={onAdd}
          className="flex flex-col items-center gap-1 rounded-2xl border border-neon-blue/30 bg-neon-blue/10 px-5 py-2.5 font-mono text-xs text-neon-blue shadow-neon-blue transition-all hover:bg-neon-blue/20 active:scale-95"
        >
          <span className="text-lg leading-none font-bold">+</span>
          <span>Add</span>
        </button>

        {/* Transfer */}
        <button
          onClick={onTransfer}
          className="flex flex-col items-center gap-1 rounded-2xl border border-neon-purple/20 bg-neon-purple/8 px-4 py-2.5 font-mono text-xs text-neon-purple transition-all hover:bg-neon-purple/15 active:scale-95"
        >
          <span className="text-lg leading-none">⇄</span>
          <span>Transfer</span>
        </button>

        {/* Transactions */}
        <button
          onClick={() => router.push("/transactions")}
          className={clsx(
            "flex flex-col items-center gap-1 px-4 py-1 font-mono text-xs transition-colors",
            pathname === "/transactions" ? "text-neon-blue" : "text-slate-600 hover:text-slate-400"
          )}
        >
          <span className="text-lg leading-none">≡</span>
          <span>Log</span>
        </button>

      </div>
    </nav>
  );
}
