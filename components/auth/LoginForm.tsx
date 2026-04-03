"use client";
import { useState } from "react";
import { getClient } from "@/lib/supabase";

type State = "idle" | "sending" | "sent" | "error";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState("sending");
    setError("");

    const supabase = getClient();
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (err) {
      setError(err.message);
      setState("error");
    } else {
      setState("sent");
    }
  }

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center gap-4 text-center animate-fade-up">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-neon-green/30 bg-neon-green/10">
          <span className="text-2xl text-neon-green">✓</span>
        </div>
        <div>
          <p className="font-medium text-slate-100">Check your inbox</p>
          <p className="mt-1 text-sm text-slate-500">
            Magic link sent to <span className="text-slate-300">{email}</span>
          </p>
        </div>
        <button
          onClick={() => setState("idle")}
          className="font-mono text-xs text-slate-600 hover:text-slate-400 transition-colors"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4 animate-slide-up">
      <div className="flex flex-col gap-1.5">
        <label className="font-mono text-xs uppercase tracking-widest text-slate-500">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoFocus
          required
          className="neon-input w-full rounded-xl border border-white/8 bg-navy-800 px-4 py-3 text-sm text-slate-100 placeholder-slate-600 transition-all duration-200"
        />
      </div>

      {state === "error" && (
        <p className="rounded-xl border border-neon-red/20 bg-neon-red/5 px-4 py-2.5 font-mono text-xs text-neon-red">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "sending" || !email.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-neon-blue/30 bg-neon-blue/8 py-3.5 text-sm font-medium text-neon-blue transition-all duration-200 hover:border-neon-blue/60 hover:bg-neon-blue/15 hover:shadow-neon-blue disabled:cursor-not-allowed disabled:opacity-30 active:scale-95"
      >
        {state === "sending" ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-neon-blue/30 border-t-neon-blue" />
            Sending…
          </>
        ) : (
          "Send magic link →"
        )}
      </button>

      <p className="text-center font-mono text-xs text-slate-700">
        No password. Just click the link in your email.
      </p>
    </form>
  );
}
