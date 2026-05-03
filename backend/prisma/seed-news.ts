import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding news...');

    // Asigură-te că există măcar un user admin pentru `authorId`
    let author = await prisma.user.findFirst({
        where: { role: 'ADMIN' }
    });

    if (!author) {
        author = await prisma.user.create({
            data: {
                email: 'admin_news@liga.com',
                password: 'hashed_password_dummy',
                role: 'ADMIN'
            }
        });
    }

    const newsItems = [
        {
            title: 'Welcome to Alborz League 2026/2027!',
            excerpt: 'The new season is finally here. Check out the latest groups, rules, and teams.',
            content: 'We are thrilled to announce the kickoff of the deeply anticipated 2026/2027 season for Alborz League. This season brings new team limits, advanced disciplinary tracking, and the brand-new Premium Manager Portal.',
            imageUrl: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1000&auto=format&fit=crop',
            isPublished: true,
            authorId: author.id
        },
        {
            title: 'Disciplinary Committee: New Red Card Rules',
            excerpt: 'Starting Matchday 3, automatic suspensions have been increased for straight red cards.',
            content: 'Please be advised that the disciplinary committee has decided to enforce stricter policies regarding unsportsmanlike behavior. Straight red cards will now incur a minimum of 2 matches suspension, effective immediately from round 3.',
            imageUrl: 'https://images.unsplash.com/photo-1508344928928-7137b29de216?q=80&w=1000&auto=format&fit=crop',
            isPublished: true,
            authorId: author.id
        },
        {
            title: 'Transfer Window Deadline Approaches',
            excerpt: 'Managers have 48 hours left to finalize their mid-season roster changes.',
            content: 'The mid-season transfer window will strictly close this Friday at 23:59. Make sure to submit your requests early to allow the Admins sufficient time to review and validate the legitimation numbers.',
            imageUrl: 'https://images.unsplash.com/photo-1549479373-c6eff9fdd773?q=80&w=1000&auto=format&fit=crop',
            isPublished: true,
            authorId: author.id
        }
    ];

    for (const item of newsItems) {
        await prisma.news.create({
            data: item
        });
    }

    console.log('Successfully seeded news.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
