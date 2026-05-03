import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Linking Manager to Team 1...');

    const admin = await prisma.user.findUnique({
        where: { email: 'manager@liga.com' }
    });

    if (!admin) {
        console.error('Manager user not found!');
        process.exit(1);
    }

    const team = await prisma.team.findFirst();

    if (!team) {
        console.error('No teams found!');
        process.exit(1);
    }

    await prisma.team.update({
        where: { id: team.id },
        data: {
            managerId: admin.id
        }
    });

    console.log(`Successfully linked ${admin.email} (ID: ${admin.id}) to Team ${team.name} (ID: ${team.id}).`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
