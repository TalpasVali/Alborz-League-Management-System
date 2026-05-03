const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testGen() {
  try {
    // We need to mock the service or just run the logic
    // But since I have the code, I'll just run a check on what's in the DB AFTER the user's latest attempt
    const matches = await prisma.match.findMany({
      where: { seriesId: 8 },
      orderBy: [{ round: 'asc' }, { matchDate: 'asc' }],
      take: 20
    });

    console.log(`Found ${matches.length} matches for Series 8`);
    matches.forEach(m => {
      console.log(`Round ${m.round}: Field ${m.fieldId} at ${m.matchDate.toISOString()}`);
    });

  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

testGen();
