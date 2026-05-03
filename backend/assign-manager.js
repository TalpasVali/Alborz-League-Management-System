const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const managerEmail = 'manager@liga.com';
    const user = await prisma.user.findUnique({
        where: { email: managerEmail }
    });

    if (!user) {
        console.error('Manager user not found!');
        return;
    }

    const team = await prisma.team.findFirst({
        where: { managerId: null }
    });

    if (!team) {
        console.error('No team without manager found!');
        return;
    }

    const updatedTeam = await prisma.team.update({
        where: { id: team.id },
        data: { managerId: user.id }
    });

    console.log(`Success! User ${user.email} (ID: ${user.id}) is now manager of Team "${updatedTeam.name}" (ID: ${updatedTeam.id})`);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
