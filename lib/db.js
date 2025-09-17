
import { PrismaClient } from '@prisma/client';
let prisma;
if (!globalThis.__prisma__) globalThis.__prisma__ = new PrismaClient();
prisma = globalThis.__prisma__;
export default prisma;
