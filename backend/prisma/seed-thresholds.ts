import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const result = await prisma.$executeRaw`
        UPDATE "Season"
        SET "yellowCardThresholds" = ARRAY[4,7,9,10,11,12,13,14,15]::integer[]
        WHERE cardinality("yellowCardThresholds") = 0
    `;
    console.log(`Updated ${result} season(s) with default yellowCardThresholds.`);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
