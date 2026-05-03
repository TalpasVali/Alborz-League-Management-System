const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  try {
    const teams = await prisma.team.count();
    const series = await prisma.series.count();
    const matches = await prisma.match.count();
    console.log(`TEAMS: ${teams}`);
    console.log(`SERIES: ${series}`);
    console.log(`MATCHES: ${matches}`);
    
    if (teams > 0) {
      const sample = await prisma.team.findFirst({ select: { name: true, series: { select: { name: true } } } });
      console.log(`Sample Team: ${sample.name} in Series: ${sample.series?.name}`);
    }
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

check();
