// Singleton Prisma client configured with SQLite WAL mode for fast concurrent reads
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaWalReady: boolean | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

// Enable SQLite WAL mode once per process so reads never block on writes
if (!globalForPrisma.prismaWalReady && process.env.DATABASE_URL?.startsWith("file:")) {
  globalForPrisma.prismaWalReady = true;
  prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;").catch(() => undefined);
  prisma.$queryRawUnsafe("PRAGMA synchronous = NORMAL;").catch(() => undefined);
}

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
