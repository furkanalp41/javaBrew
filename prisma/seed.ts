import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client.js";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  }),
});

async function main() {
  const email = "demo@javabrew.dev";
  const passwordHash = await bcrypt.hash("coffee123", 10);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, displayName: "Demo Barista" },
    create: {
      email,
      passwordHash,
      displayName: "Demo Barista",
      locale: "tr",
      stats: { create: {} },
    },
  });

  console.log("☕ Seeded demo user → email: demo@javabrew.dev  password: coffee123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
