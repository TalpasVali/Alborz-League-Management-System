// backend/prisma/seed.ts

import { PrismaClient, Role, MatchStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Începe popularea bazei de date...');

  // 1. Curățăm baza de date
  await prisma.suspension.deleteMany();
  await prisma.matchEvent.deleteMany();
  await prisma.match.deleteMany();
  await prisma.standing.deleteMany();
  await prisma.player.deleteMany();
  await prisma.team.deleteMany();
  await prisma.stageTemplate.deleteMany();
  await prisma.series.deleteMany();
  await prisma.season.deleteMany();
  await prisma.league.deleteMany();
  await prisma.user.deleteMany();
  await prisma.field.deleteMany();

  console.log('🧹 Baza de date a fost curățată.');

  // 2. Creăm parola criptată
  const salt = await bcrypt.genSalt();
  const password = await bcrypt.hash('Parola123!', salt);

  // 3. Creăm Utilizatorii
  await prisma.user.createMany({
    data: [
      { email: 'admin@liga.com', password: password, role: Role.ADMIN },
      { email: 'manager@liga.com', password: password, role: Role.MANAGER },
    ]
  });

  console.log('👤 Utilizatori creați: Admin și Manager.');

  // 4. Structura oferită de utilizator
  const seasonData = {
    "season": "2025-2026",
    "teamsByDivision": {
      "Liga 1": [
        "ACS NINIROX", "ACS DINOZAURII", "ATLETICO RAUL", "AS GLISSANDO", "ACS MEWI IDEAL",
        "ACS VOINTA GIROC", "AS DEDY MID", "SCORPIONII", "ACS SPORTING FC", "AS RAPID TIMISOARA",
        "PROFESORII CS TIMISOARA", "SFK MLADOST 09", "CFR", "FINTIM CS FC ELECTRICA 1869",
        "DM DROGERIEMARKT", "AC SINANDREI", "TOP ALUMINO", "ACS AUTO DRAGAN"
      ],
      "Liga 2 A": [
        "ACS HARFELE", "FC BIZONII", "ACS DENAR CONTINENTAL AP", "NATIONAL 2006", "WELDERS IT",
        "ACS UNITED BOYS AC", "CATENA TIMISOARA", "NO NAME GIROC", "ACS AIK DRACULA",
        "CS URS NITCHIDORF", "BIZCAFFE", "JUVENTUS TIMISOARA", "GRASII", "MACII", "TAO-TIM", "VIITORUL"
      ],
      "Liga 2 B": [
        "AS RED DEVILS 99", "TLC", "AS TEO POOL", "RIPENSIA", "TEQUILA", "BALKAN BISTRO",
        "VALEO TIMISOARA", "ASCENDRO", "HELLA ELECTRONICS FORVIA", "CSM TIM", "PLOPI",
        "CS STRANIERII RECAS", "INTERNATIONAL TM", "LA LA LAND", "THE TEAM", "LEII"
      ],
      "Liga 3 A": [
        "ACS INGINERII TIMISOARA", "FURIA ROJA", "UMT", "RED STARS", "PARMA RUMENA", "HAMILTON",
        "DINOZAURII 2", "ZF LIFETEC", "AS FC REAL TIMISOARA", "TERMOCLIMAT", "ATHLETIC",
        "HERAEUS ELECTRONICS", "FLEX TIM", "SMARTWOOD ROMANIA", "ATLETICO TEXTILA", "ACS FC MLADOST PETROVASELO"
      ],
      "Liga 3 B": [
        "ALIPRINT SERVICE", "FCU TIMISOARA", "CONTINENTAL FV", "FC BASARABIA", "FAIR PLAY TIMISOARA",
        "HUSENII", "CF INDEPENDIENTE TM", "NOVUM TEAM", "TERASA OANA", "B 32 ARMY", "LEX", "TMT",
        "FC GLADIATOROS", "FC TITANII TEAM", "NOKIA", "AEK TIMISOARA"
      ],
      "Liga 4 A": [
        "COPIII ZAPEZII", "SELECAO BRASIL", "ROB'S TEAM", "DUMBRAVITA 80`S", "SHELL FC",
        "FC TIMISUL URSENI", "VITABOLIC CREW", "SPORTUL STUDENTESC", "FC SPRITZING",
        "YOUNG BOYS FC", "FC CAMBUZA LIPOVEI TIMISOARA", "VENUS", "LEII TM"
      ],
      "Liga 4 B": [
        "FC SPARTANII", "INTER HD", "FC COMTIM ROMANIA", "AS VIITORUL IOHANISFELD", "HATTRICK MANIACS",
        "GOAL DIGGERS FC", "RISING BALLERS", "CSS NEW GEN", "DM 2", "LEII GREI", "JOGA BONITO",
        "FC PHOENIX", "WOLVES UNITED"
      ]
    }
  };

  const seriesCreationData = Object.keys(seasonData.teamsByDivision).map((divisionName) => {
    let level = 1;
    if (divisionName.includes('2')) level = 2;
    if (divisionName.includes('3')) level = 3;
    if (divisionName.includes('4')) level = 4;

    const teamNames = seasonData.teamsByDivision[divisionName as keyof typeof seasonData.teamsByDivision];
    const n = teamNames.length;
    const evenN = n % 2 === 0 ? n : n + 1;
    const totalRounds = (evenN - 1) * 2; // Assuming 2 legs (Tur + Retur)

    return {
      name: divisionName,
      level: level,
      promotionCount: 2,
      relegationCount: 2,
      playoffCount: 1,
      totalRounds: totalRounds
    };
  });

  const league = await prisma.league.create({
    data: {
      name: 'Alborz Championship',
      description: 'The ultimate minifootball competition.',
      seasons: {
        create: {
          name: seasonData.season,
          isActive: true,
          series: {
            create: seriesCreationData,
          },
        },
      },
    },
    include: {
      seasons: {
        include: {
          series: true,
        },
      },
    },
  });

  const season = league.seasons[0];
  console.log(`🏆 Competition structure created: ${season.series.length} Series in Season ${season.name}.`);

  // 5. Creăm Terenuri
  const fields = await Promise.all([
    prisma.field.create({ data: { name: 'Main Arena', location: 'Timișoara' } }),
    prisma.field.create({ data: { name: 'Baza 2', location: 'Giroc' } }),
    prisma.field.create({ data: { name: 'Sintetic Sud', location: 'Calea Șagului' } })
  ]);

  // 6. Funcție pentru a popula o serie cu echipele reale
  async function populateSeries(seriesRecord: any, teamNames: string[]) {
    const teams: any[] = [];

    // Creăm echipele și jucătorii pentru această divizie
    for (const teamName of teamNames) {
      const team = await prisma.team.create({
        data: {
          name: teamName,
          seriesId: seriesRecord.id,
        }
      });
      teams.push(team);

      // Clasament la început de sezon: totul pe zero
      await prisma.standing.create({
        data: {
          seriesId: seriesRecord.id,
          teamId: team.id,
          points: 0,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          goalsFor: 0,
          goalsAgainst: 0,
        }
      });
    }

    console.log(`✅ ${seriesRecord.name} populated with ${teams.length} teams.`);
  }

  // Iterăm prin structura de dicționar și populăm
  for (const seriesRecord of season.series) {
    const teamNames = seasonData.teamsByDivision[seriesRecord.name as keyof typeof seasonData.teamsByDivision];
    if (teamNames) {
      await populateSeries(seriesRecord, teamNames);
    }
  }

  console.log('🏁 Seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
