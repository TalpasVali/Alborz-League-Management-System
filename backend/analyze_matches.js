const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function analyze() {
  try {
    // Find Liga 1 series ID
    const series = await prisma.series.findFirst({ where: { name: 'Liga 1' } });
    if (!series) { console.log('Series Liga 1 not found'); return; }
    
    const matches = await prisma.match.findMany({
      where: { seriesId: series.id },
      orderBy: [ { round: 'asc' }, { matchDate: 'asc' } ],
      include: { homeTeam: true, awayTeam: true, field: true }
    });

    console.log(`Analyzing ${matches.length} matches for ${series.name} (ID: ${series.id})`);
    
    // Group by round
    const rounds = {};
    matches.forEach(m => {
      if (!rounds[m.round]) rounds[m.round] = [];
      rounds[m.round].push(m);
    });

    Object.keys(rounds).sort((a,b) => a-b).slice(0, 5).forEach(r => {
      console.log(`\n--- ROUND ${r} ---`);
      rounds[r].forEach(m => {
        const dateStr = m.matchDate.toISOString().replace('T', ' ').substring(0, 16);
        console.log(`[${dateStr}] [${m.field.name}] ${m.homeTeam.name} vs ${m.awayTeam.name}`);
      });
    });

  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

analyze();
