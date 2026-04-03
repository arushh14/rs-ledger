/**
 * Billing cycle helpers.
 * Default cycle: 20th of month N → 19th of month N+1.
 * The start day is configurable per user (stored in profile.cycle_start_day).
 */

export interface Cycle {
  start: Date;
  end: Date;
  label: string; // e.g. "Mar 20 – Apr 19"
}

export function getCycle(date: Date, startDay = 20): Cycle {
  const d = date.getDate();
  let cycleStart: Date;

  if (d >= startDay) {
    cycleStart = new Date(date.getFullYear(), date.getMonth(), startDay);
  } else {
    // Go back one month
    const m = date.getMonth() === 0 ? 11 : date.getMonth() - 1;
    const y = date.getMonth() === 0 ? date.getFullYear() - 1 : date.getFullYear();
    cycleStart = new Date(y, m, startDay);
  }

  const cycleEnd = new Date(cycleStart);
  cycleEnd.setMonth(cycleEnd.getMonth() + 1);
  cycleEnd.setDate(startDay - 1);

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  return {
    start: cycleStart,
    end: cycleEnd,
    label: `${fmt(cycleStart)} – ${fmt(cycleEnd)}`,
  };
}

export function isInCycle(dateStr: string, cycle: Cycle): boolean {
  const d = new Date(dateStr);
  return d >= cycle.start && d <= cycle.end;
}

/** Returns the last N cycles in reverse chronological order */
export function getLastNCycles(n: number, startDay = 20, from = new Date()): Cycle[] {
  const cycles: Cycle[] = [];
  let cursor = new Date(from);
  for (let i = 0; i < n; i++) {
    cycles.push(getCycle(cursor, startDay));
    // Step back one month
    cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, cursor.getDate());
  }
  return cycles;
}
