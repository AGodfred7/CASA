import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const g = globalThis;

export async function sql(text, params = []) {
  if (databaseUrl !== "") {
    g.__casaPgPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    return (await g.__casaPgPool.query(text, params)).rows;
  }
  g.__casaLocal ??= startLocal().catch((error) => {
    g.__casaLocal = undefined;
    throw error;
  });
  return (await (await g.__casaLocal).query(text, params)).rows;
}

async function startLocal() {
  const db = new PGlite(".casa-local-db");
  const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(await readFile(`migrations/${file}`, "utf8"));
  }
  return db;
}
