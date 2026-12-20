import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Pool } from "pg";

/**
 * Storage backends (server-only):
 *  - Supabase (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY): service-role client;
 *    tables have Row Level Security with NO public policies.
 *  - Postgres (DATABASE_URL), e.g. Railway: pooled connection over the private
 *    network. Migrations run via `npm run migrate` before the server starts.
 * Sensitive fields are AES-256-GCM encrypted by the app before reaching either.
 */
const TABLES = new Set(["prequalification_requests", "loan_applications", "bank_authorizations", "contact_messages"]);
const COLUMN = /^[a-z_][a-z0-9_]*$/;

const useSupabase = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
const usePostgres = () => Boolean(process.env.DATABASE_URL);

export function dbConfigured() {
  return useSupabase() || usePostgres();
}

let supa: SupabaseClient | null = null;
function supabase(): SupabaseClient {
  supa ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supa;
}

let pool: Pool | null = null;
function pgPool(): Pool {
  pool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    ssl: process.env.PGSSL === "require" ? { rejectUnauthorized: false } : undefined,
  });
  return pool;
}

/** Table and column names come from our own code; validate anyway. Values are always parameterized. */
function columns(table: string, row: Record<string, unknown>) {
  if (!TABLES.has(table)) throw new Error("Unknown table");
  const cols = Object.keys(row).filter((k) => row[k] !== undefined);
  for (const c of cols) if (!COLUMN.test(c)) throw new Error("Invalid column");
  return cols;
}

const code = (e: unknown) => (e as { code?: string })?.code ?? "unknown";

export async function insertRow(table: string, row: Record<string, unknown>) {
  if (!dbConfigured()) throw new Error("Storage is not configured");
  if (useSupabase()) {
    const { data, error } = await supabase().from(table).insert(row).select("id, reference_id").single();
    if (error) throw new Error(`DB insert failed (${table}): ${error.code ?? "unknown"}`);
    return data as { id: string; reference_id: string };
  }
  const cols = columns(table, row);
  const sql =
    `insert into public.${table} (${cols.map((c) => `"${c}"`).join(", ")}) ` +
    `values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id, reference_id`;
  try {
    const res = await pgPool().query(sql, cols.map((c) => row[c]));
    return res.rows[0] as { id: string; reference_id: string };
  } catch (e) {
    throw new Error(`DB insert failed (${table}): ${code(e)}`);
  }
}

export async function updateRow(table: string, id: string, patch: Record<string, unknown>) {
  if (useSupabase()) {
    const { error } = await supabase().from(table).update(patch).eq("id", id);
    if (error) console.error(`DB update failed (${table}): ${error.code ?? "unknown"}`);
    return;
  }
  const cols = columns(table, patch);
  if (!cols.length) return;
  const sql = `update public.${table} set ${cols.map((c, i) => `"${c}" = $${i + 1}`).join(", ")} where id = $${cols.length + 1}`;
  try {
    await pgPool().query(sql, [...cols.map((c) => patch[c]), id]);
  } catch (e) {
    console.error(`DB update failed (${table}): ${code(e)}`);
  }
}
