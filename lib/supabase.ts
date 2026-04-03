import { createBrowserClient } from "@supabase/ssr";
import type { Profile, Transaction, Transfer } from "./types";

// Browser-side singleton — safe to call from any "use client" component
export function getClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// ─── Profile ───────────────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await getClient()
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  return data ?? null;
}

export async function upsertProfile(profile: Partial<Profile> & { id: string }) {
  const { error } = await getClient().from("profiles").upsert(profile);
  if (error) throw new Error(`Profile save failed: ${error.message}`);
}

// ─── Transactions ──────────────────────────────────────────────────────────────

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const { data } = await getClient()
    .from("transactions")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });
  return data ?? [];
}

export async function addTransaction(tx: Omit<Transaction, "id" | "created_at">) {
  return getClient().from("transactions").insert(tx);
}

export async function deleteTransaction(id: string) {
  return getClient().from("transactions").delete().eq("id", id);
}

// ─── Transfers ─────────────────────────────────────────────────────────────────

export async function getTransfers(userId: string): Promise<Transfer[]> {
  const { data } = await getClient()
    .from("transfers")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false });
  return data ?? [];
}

export async function addTransfer(tr: Omit<Transfer, "id" | "created_at">) {
  return getClient().from("transfers").insert(tr);
}

export async function deleteTransfer(id: string) {
  return getClient().from("transfers").delete().eq("id", id);
}
