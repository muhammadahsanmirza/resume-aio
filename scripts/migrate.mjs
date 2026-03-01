#!/usr/bin/env node
/**
 * Database migration runner for CV Creator
 *
 * Usage:
 *   pnpm db:migrate          — run all pending migrations
 *   pnpm db:migrate:dry      — print SQL without executing
 *
 * Requires DATABASE_URL in .env.local:
 *   DATABASE_URL=postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres
 */

import { readFileSync, readdirSync, existsSync } from "fs";
import { resolve, dirname, basename } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DRY_RUN = process.argv.includes("--dry-run");

// ── Validate env ────────────────────────────────────────────────────────────

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("❌  DATABASE_URL is not set.");
  console.error("    Add it to .env.local and run again:");
  console.error("    DATABASE_URL=postgresql://postgres:<pw>@db.<ref>.supabase.co:5432/postgres");
  process.exit(1);
}

// ── Discover migrations ─────────────────────────────────────────────────────

const MIGRATIONS_DIR = resolve(__dirname, "../supabase/migrations");
if (!existsSync(MIGRATIONS_DIR)) {
  console.error(`❌  Migrations directory not found: ${MIGRATIONS_DIR}`);
  process.exit(1);
}

const files = readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort(); // alphabetical = chronological when prefixed with timestamp

if (files.length === 0) {
  console.log("ℹ️  No migration files found in supabase/migrations/");
  process.exit(0);
}

console.log(`\n📦 CV Creator — Database Migration Runner`);
console.log(`   Mode: ${DRY_RUN ? "DRY RUN (no changes)" : "LIVE"}`);
console.log(`   Target: ${DATABASE_URL.replace(/:[^:@]+@/, ":***@")}`);
console.log(`   Found ${files.length} migration file(s)\n`);

if (DRY_RUN) {
  for (const file of files) {
    const sql = readFileSync(resolve(MIGRATIONS_DIR, file), "utf8");
    console.log(`── ${file} ──────────────────────────`);
    console.log(sql.trim());
    console.log();
  }
  console.log("✅  Dry run complete. No changes were made.");
  process.exit(0);
}

// ── Connect and run ─────────────────────────────────────────────────────────

const { default: pg } = await import("pg");
const { Client } = pg;

const client = new Client({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes("supabase.co")
    ? { rejectUnauthorized: false }
    : false,
  connectionTimeoutMillis: 10_000,
});

try {
  process.stdout.write("Connecting to database... ");
  await client.connect();
  console.log("✓");

  // Ensure migration tracking table exists
  await client.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Find already-applied migrations
  const { rows: applied } = await client.query(
    "SELECT filename FROM _migrations ORDER BY filename"
  );
  const appliedSet = new Set(applied.map((r) => r.filename));

  const pending = files.filter((f) => !appliedSet.has(f));

  if (pending.length === 0) {
    console.log("✅  All migrations are already applied. Nothing to do.\n");
    await client.end();
    process.exit(0);
  }

  console.log(`\nApplying ${pending.length} migration(s):\n`);

  for (const file of pending) {
    const sql = readFileSync(resolve(MIGRATIONS_DIR, file), "utf8");
    const name = basename(file);

    process.stdout.write(`  ▶  ${name} ... `);
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        "INSERT INTO _migrations (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING",
        [file]
      );
      await client.query("COMMIT");
      console.log("✓ done");
    } catch (err) {
      await client.query("ROLLBACK");
      console.log("✗ FAILED");
      console.error(`\n❌  Error in ${name}:\n    ${err.message}\n`);
      throw err;
    }
  }

  console.log(`\n✅  ${pending.length} migration(s) applied successfully!\n`);
} catch (err) {
  console.error("\n❌  Migration runner failed:", err.message);
  process.exit(1);
} finally {
  await client.end().catch(() => {});
}
