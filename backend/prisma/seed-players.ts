import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const firstNames = [
  'Alexandru', 'Andrei', 'Bogdan', 'Cătălin', 'Claudiu', 'Constantin', 'Cosmin', 'Cristian',
  'Daniel', 'David', 'Denis', 'Dragoș', 'Eduard', 'Emanuel', 'Florin', 'Gabriel', 'George',
  'Georgian', 'Gheorghe', 'Ionuț', 'Ioan', 'Liviu', 'Lucian', 'Marian', 'Mihai', 'Mircea',
  'Nicolae', 'Octavian', 'Ovidiu', 'Paul', 'Radu', 'Raul', 'Robert', 'Sergiu', 'Silviu',
  'Ștefan', 'Tudor', 'Valentin', 'Victor', 'Vlad', 'Adrian', 'Alin', 'Bogdan', 'Ciprian',
  'Darius', 'Dorin', 'Felix', 'Horia', 'Iulian', 'Laurențiu',
];

const lastNames = [
  'Pop', 'Popa', 'Ionescu', 'Gheorghe', 'Constantin', 'Marin', 'Popescu', 'Dumitru',
  'Stan', 'Stoica', 'Florea', 'Ion', 'Mihai', 'Dinu', 'Cristea', 'Dobre', 'Radu',
  'Matei', 'Niculescu', 'Moldovan', 'Nistor', 'Petrescu', 'Vlad', 'Rusu', 'Oprea',
  'Sandu', 'Ene', 'Lungu', 'Cojocaru', 'Bălăceanu', 'Bogdan', 'Ciobanu', 'Dănilă',
  'Filimon', 'Grecu', 'Iancu', 'Luca', 'Mureșan', 'Neagu', 'Olaru', 'Pavel',
  'Roșu', 'Simon', 'Toma', 'Ungureanu', 'Vasile', 'Zamfir', 'Ardelean', 'Blaj', 'Coman',
];

const positions = ['Portar', 'Fundaș', 'Fundaș', 'Mijlocaș', 'Mijlocaș', 'Mijlocaș', 'Atacant', 'Atacant'];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log('🌱 Populare jucători...');

  const existingPlayers = await prisma.player.count();
  if (existingPlayers > 0) {
    console.log(`⚠️  Există deja ${existingPlayers} jucători. Șterg și recreez...`);
    await prisma.player.deleteMany();
  }

  const teams = await prisma.team.findMany({ select: { id: true, name: true } });
  console.log(`📋 ${teams.length} echipe găsite.`);

  let playerCounter = 1;
  let totalCreated = 0;

  for (const team of teams) {
    const playerCount = Math.floor(Math.random() * 5) + 9; // 9-13 jucători per echipă
    const usedJerseys = new Set<number>();

    for (let i = 0; i < playerCount; i++) {
      let jersey: number;
      do {
        jersey = Math.floor(Math.random() * 29) + 1; // 1-30
      } while (usedJerseys.has(jersey));
      usedJerseys.add(jersey);

      const position = i === 0 ? 'Portar' : getRandom(positions.filter(p => p !== 'Portar'));

      await prisma.player.create({
        data: {
          firstName: getRandom(firstNames),
          lastName: getRandom(lastNames),
          registrationNumber: `ALB-${String(playerCounter).padStart(5, '0')}`,
          jerseyNumber: jersey,
          position,
          teamId: team.id,
          isSuspended: false,
        },
      });

      playerCounter++;
      totalCreated++;
    }

    console.log(`✅ ${team.name}: ${playerCount} jucători adăugați.`);
  }

  console.log(`\n🏁 Done! ${totalCreated} jucători creați pentru ${teams.length} echipe.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
