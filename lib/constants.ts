import type { CategoryMeta } from "./types";

// Neon color palette for account assignment
export const ACCOUNT_COLORS = [
  "#00ff88", // neon green
  "#00c8ff", // neon blue
  "#b06fff", // neon purple
  "#ffb347", // neon amber
  "#ff4d6d", // neon red
];

export const CATEGORIES: Record<string, CategoryMeta> = {
  income:  { label: "Income & Salary",       color: "#00ff88", type: "income",  icon: "↑" },
  rent:    { label: "Rent / EMI / Bills",    color: "#ff4d6d", type: "expense", icon: "🏠" },
  food:    { label: "Food & Dining",         color: "#ffb347", type: "expense", icon: "🍜" },
  subs:    { label: "Subs & Entertainment",  color: "#b06fff", type: "expense", icon: "📱" },
  invest:  { label: "Investments & Savings", color: "#00c8ff", type: "expense", icon: "📈" },
  misc:    { label: "Miscellaneous",         color: "#94a3b8", type: "expense", icon: "·" },
};

export const PURPOSE_OPTIONS = [
  {
    id: "spending",
    label: "Track Spending",
    desc: "See exactly where every rupee goes",
    icon: "◎",
  },
  {
    id: "savings",
    label: "Grow Savings",
    desc: "Monitor progress toward financial goals",
    icon: "◈",
  },
  {
    id: "budgeting",
    label: "Budget Better",
    desc: "Set limits and stay within them",
    icon: "◉",
  },
  {
    id: "all",
    label: "All of the above",
    desc: "Complete visibility over your finances",
    icon: "◆",
  },
] as const;

export const DEFAULT_ONBOARDING = {
  purpose: null,
  accountCount: 2,
  accounts: [],
  monthlyGoal: 0,
  cycleStartDay: 20,
  currency: "INR",
};
