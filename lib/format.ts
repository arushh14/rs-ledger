/**
 * Format a number as Indian Rupees: Rs. 1,00,000
 */
export function formatINR(amount: number, compact = false): string {
  if (compact && Math.abs(amount) >= 100000) {
    const lakhs = amount / 100000;
    return `Rs. ${lakhs.toFixed(1)}L`;
  }
  if (compact && Math.abs(amount) >= 1000) {
    const k = amount / 1000;
    return `Rs. ${k.toFixed(1)}K`;
  }
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return `${amount < 0 ? "−" : ""}Rs. ${formatted}`;
}

/**
 * Parse a raw string input into a number (strips commas, Rs., etc.)
 */
export function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[Rs.,\s]/g, "").trim();
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

/**
 * Format a Date as DD MMM YYYY
 */
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
