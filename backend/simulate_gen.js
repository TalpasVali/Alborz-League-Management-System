const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function simulate() {
  try {
    const seriesId = 8;
    const series = await prisma.series.findUnique({
      where: { id: seriesId },
      include: { teams: true, stageTemplate: true },
    });

    if (!series) { console.log('Series 8 not found'); return; }

    const fieldsAllowed = series.stageTemplate?.fieldsAllowed || '';
    let availableFields = [];
    if (fieldsAllowed) {
        const fieldsAllowedIds = fieldsAllowed.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        availableFields = await prisma.field.findMany({
            where: { id: { in: fieldsAllowedIds } }
        });
    }

    if (availableFields.length === 0) {
        availableFields = await prisma.field.findMany();
    }

    console.log('Available Fields Found:', availableFields.map(f => `${f.name} (ID: ${f.id})`));

    const totalRounds = series.teams.length % 2 === 0 ? series.teams.length - 1 : series.teams.length;
    
    console.log('\n--- Simulation per Round ---');
    for (let round = 0; round < 5; round++) {
        const roundFieldPrimary = availableFields[round % availableFields.length];
        const roundFieldSecondary = availableFields[(round + 1) % availableFields.length] || roundFieldPrimary;
        
        console.log(`Round ${round + 1}: Primary Field = ${roundFieldPrimary.name} (ID: ${roundFieldPrimary.id})`);
    }

  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

simulate();
