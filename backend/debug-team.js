const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const teamId = 109;
    const team = await prisma.team.findUnique({
        where: { id: teamId },
        include: {
            series: {
                include: {
                    season: true
                }
            }
        }
    });

    console.log('--- TEAM 109 DATA ---');
    console.log(JSON.stringify(team, null, 2));
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
