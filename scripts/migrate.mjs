// Applies supabase/migrations/*.sql to DATABASE_URL (plain Postgres, e.g. Railway).
// Each file runs once, inside a transaction, and is recorded in _migrations.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL not set — skipping.");
  process.exit(0);
}

const dir = path.join(process.cwd(), "supabase", "migrations");
const client = new pg.Client({
  connectionString: url,
  ssl: process.env.PGSSL === "require" ? { rejectUnauthorized: false } : undefined,
});

try {
  await client.connect();
  await client.query(
    "create table if not exists public._migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from public._migrations")).rows.map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) {
    if (done.has(f)) continue;
    const sql = await readFile(path.join(dir, f), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into public._migrations (name) values ($1)", [f]);
      await client.query("commit");
      console.log(`[migrate] applied ${f}`);
    } catch (e) {
      await client.query("rollback");
      throw new Error(`[migrate] ${f} failed: ${e.message}`);
    }
  }
  console.log("[migrate] up to date.");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
