// Middleware handles all session-based redirects before this page renders.
// This spinner is only briefly visible during the server round-trip.
export default function RootPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-neon-blue/30 border-t-neon-blue" />
    </div>
  );
}
