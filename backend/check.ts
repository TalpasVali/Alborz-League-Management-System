import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function check() {
    console.log('Players:', await prisma.player.count());
    console.log('Seasons:', await prisma.season.count());
    console.log('Leagues:', await prisma.league.count());
    console.log('Matches:', await prisma.match.count());
    console.log('Suspensions:', await prisma.suspension.count());
}

check().finally(() => prisma.$disconnect());
