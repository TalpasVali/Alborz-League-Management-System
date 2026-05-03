const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const email = 'tester_manual@test.com';
    try {
        const user = await prisma.user.update({
            where: { email },
            data: { role: 'ADMIN' }
        });
        console.log(`User ${user.email} promoted to ${user.role}`);
    } catch (err) {
        console.error('Failed to promote user:', err.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
