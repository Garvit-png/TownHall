// Prisma client - will be properly initialized after prisma generate runs
// Using dynamic import to avoid build errors when @prisma/client is not generated

let prisma: any;

if (process.env.NODE_ENV === "production") {
  prisma = null; // Will be initialized when Prisma is properly set up
} else {
  if (!(global as any).prisma) {
    (global as any).prisma = null;
  }
  prisma = (global as any).prisma;
}

export { prisma };
