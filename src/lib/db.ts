import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

// SQLite file path. Defaults to the repo-root dev.db so the app runs with zero
// configuration; override with DATABASE_URL (e.g. a Postgres URL) when desired.
const url = process.env.DATABASE_URL ?? "file:./dev.db";

const makeClient = () =>
  new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

// Reuse a single client across hot-reloads in dev to avoid exhausting handles.
const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof makeClient>;
};

export const prisma = globalForPrisma.prisma ?? makeClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
