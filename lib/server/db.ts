import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function dbConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Server-only Supabase client using the service-role key.
 * All tables have Row Level Security enabled with NO public policies, so the
 * public anon key can never read submissions — only this server can write.
 */
export function db(): SupabaseClient {
  if (!dbConfigured()) throw new Error("Supabase is not configured");
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export async function updateRow(table: string, id: string, patch: Record<string, unknown>) {
  const { error } = await db().from(table).update(patch).eq("id", id);
  if (error) console.error(`DB update failed (${table}): ${error.code ?? "unknown"}`);
}

export async function insertRow(table: string, row: Record<string, unknown>) {
  const { data, error } = await db().from(table).insert(row).select("id, reference_id").single();
  if (error) throw new Error(`DB insert failed (${table}): ${error.code ?? "unknown"}`);
  return data as { id: string; reference_id: string };
}
