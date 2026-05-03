import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
    const user = await prisma.user.findUnique({ where: { email: 'admin@liga.com' } });
    if (user) {
        console.log('✅ User found:', user.email);
        const pwMatches = await bcrypt.compare('Parola123!', user.password);
        console.log('🔑 Password matches Parola123!:', pwMatches);
    } else {
        console.log('❌ User NOT found');
    }
}
main().finally(() => prisma.$disconnect());
