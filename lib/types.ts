// ─── Onboarding ────────────────────────────────────────────────────────────────

export type AppPurpose = "spending" | "savings" | "budgeting" | "all";

export interface AccountConfig {
  id: string;          // slug e.g. "hdfc"
  label: string;       // display name e.g. "HDFC Salary"
  color: string;       // hex color for UI
  startingBalance: number;
}

export interface OnboardingData {
  purpose: AppPurpose | null;
  accountCount: number;
  accounts: AccountConfig[];
  monthlyGoal: number;
  cycleStartDay: number; // default 20
  currency: string;     // "INR"
}

// ─── Profile (stored in Supabase) ──────────────────────────────────────────────

export interface Profile {
  id: string;
  onboarding_done: boolean;
  purpose: AppPurpose;
  monthly_goal: number;
  accounts: AccountConfig[];
  cycle_start_day: number;
  currency: string;
  created_at: string;
}

// ─── Transaction ───────────────────────────────────────────────────────────────

export type CategoryKey = "income" | "rent" | "food" | "subs" | "invest" | "misc";

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  category: CategoryKey;
  account_id: string;  // matches AccountConfig.id
  note: string;
  date: string;        // ISO date
  created_at: string;
}

// ─── Transfer ──────────────────────────────────────────────────────────────────

export interface Transfer {
  id: string;
  user_id: string;
  amount: number;
  from_account: string;
  to_account: string;
  note: string;
  date: string;
  created_at: string;
}

// ─── UI helpers ────────────────────────────────────────────────────────────────

export interface CategoryMeta {
  label: string;
  color: string;
  type: "income" | "expense";
  icon: string;
}
