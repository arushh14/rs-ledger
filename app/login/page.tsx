import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-900 px-5 py-12 safe-top safe-bottom">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-neon-blue/5 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-48 w-48 rounded-full bg-neon-purple/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <div className="relative flex h-14 w-14 items-center justify-center">
            <div className="absolute inset-0 rounded-2xl bg-neon-blue/10 animate-pulse-neon" />
            <span className="relative font-serif text-3xl font-bold text-neon-blue glow-blue">₹</span>
          </div>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-slate-50">Rs. Ledger</h1>
            <p className="mt-1 text-sm text-slate-600">Your private finance tracker</p>
          </div>
        </div>

        {/* Form */}
        <LoginForm />
      </div>

      <p className="mt-10 font-mono text-xs text-slate-800">private by design · no ads · no tracking</p>
    </div>
  );
}
