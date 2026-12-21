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
const TABLES = new Set(["prequalification_requests", "loan_applications", "bank_authorizations", "contact_messages", "email_log"]);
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

/* ───────── Admin reads (server-only; callers must check isAdmin() first) ───────── */
export type AppRecord = Record<string, unknown> & { reference_id: string; created_at: unknown };

const BANK_COLS = [
  "reference_id", "account_holder", "bank_name", "account_type", "branch_name", "branch_address", "branch_street",
  "routing_enc", "account_enc", "account_last4", "verification_status", "verification_method",
  "verified_bank_name", "verified_at", "consent_ach_version",
];

/** Applications, newest first, with the linked bank authorization merged in as bank_* fields. */
export async function readApplications(opts: { ref?: string; limit?: number } = {}): Promise<AppRecord[]> {
  const limit = Math.min(opts.limit ?? 500, 5000);
  if (useSupabase()) {
    let q = supabase().from("loan_applications").select("*").order("created_at", { ascending: false }).limit(limit);
    if (opts.ref) q = q.eq("reference_id", opts.ref);
    const { data, error } = await q;
    if (error) throw new Error(`DB read failed: ${error.code ?? "unknown"}`);
    const apps = (data ?? []) as AppRecord[];
    const refs = apps.map((a) => a.reference_id);
    const banks = refs.length
      ? ((await supabase().from("bank_authorizations").select(["related_reference", ...BANK_COLS].join(",")).in("related_reference", refs))
          .data as unknown as Record<string, unknown>[] | null) ?? []
      : [];
    const byRef = new Map(banks.map((b) => [b.related_reference as string, b]));
    return apps.map((a) => {
      const b = byRef.get(a.reference_id);
      const out: AppRecord = { ...a };
      for (const c of BANK_COLS) out[`bank_${c}`] = b?.[c] ?? null;
      return out;
    });
  }
  if (!usePostgres()) return [];
  const sel = BANK_COLS.map((c) => `b."${c}" as "bank_${c}"`).join(", ");
  try {
    const res = await pgPool().query(
      `select a.*, ${sel} from public.loan_applications a
         left join public.bank_authorizations b on b.related_reference = a.reference_id
        ${opts.ref ? "where a.reference_id = $2" : ""}
        order by a.created_at desc limit $1`,
      opts.ref ? [limit, opts.ref] : [limit],
    );
    return res.rows as AppRecord[];
  } catch (e) {
    throw new Error(`DB read failed: ${code(e)}`);
  }
}

export type EmailLogRow = {
  id: string;
  reference_id: string | null;
  created_at: unknown;
  kind: string;
  template: string | null;
  from_email: string;
  to_email: string;
  subject: string;
  body_text: string | null;
  status: string;
  error: string | null;
  attachments?: unknown;
};

/** Email history, newest first — optionally for one application/message reference. */
export async function readEmailLog(opts: { ref?: string; limit?: number } = {}): Promise<EmailLogRow[]> {
  const limit = Math.min(opts.limit ?? 200, 1000);
  if (useSupabase()) {
    let q = supabase().from("email_log").select("*").order("created_at", { ascending: false }).limit(limit);
    if (opts.ref) q = q.eq("reference_id", opts.ref);
    const { data, error } = await q;
    if (error) throw new Error(`DB read failed: ${error.code ?? "unknown"}`);
    return (data ?? []) as EmailLogRow[];
  }
  if (!usePostgres()) return [];
  try {
    const res = await pgPool().query(
      `select * from public.email_log ${opts.ref ? "where reference_id = $2" : ""} order by created_at desc limit $1`,
      opts.ref ? [limit, opts.ref] : [limit],
    );
    return res.rows as EmailLogRow[];
  } catch (e) {
    throw new Error(`DB read failed: ${code(e)}`);
  }
}

export const APPLICATION_STATUSES = ["received", "verifying", "contacted", "approved", "declined", "closed", "withdrawn"] as const;

/** Update an application's status by its reference ID. */
export async function setApplicationStatus(ref: string, status: (typeof APPLICATION_STATUSES)[number]) {
  if (!APPLICATION_STATUSES.includes(status)) throw new Error("Invalid status");
  if (useSupabase()) {
    const { error } = await supabase().from("loan_applications").update({ status }).eq("reference_id", ref);
    if (error) throw new Error(`DB update failed: ${error.code ?? "unknown"}`);
    return;
  }
  try {
    await pgPool().query(`update public.loan_applications set status = $1 where reference_id = $2`, [status, ref]);
  } catch (e) {
    throw new Error(`DB update failed: ${code(e)}`);
  }
}
