import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';

@Injectable()
export class AppearancesService {
    constructor(private prisma: PrismaService) { }

    async saveAppearances(matchId: number, playerIds: number[]) {
        const match = await this.prisma.match.findUnique({ where: { id: matchId } });
        if (!match) throw new NotFoundException('Match not found');

        await this.prisma.appearance.deleteMany({ where: { matchId } });

        if (playerIds.length === 0) return [];

        await this.prisma.appearance.createMany({
            data: playerIds.map(playerId => ({ matchId, playerId })),
            skipDuplicates: true,
        });

        return this.findByMatch(matchId);
    }

    findByMatch(matchId: number) {
        return this.prisma.appearance.findMany({
            where: { matchId },
            include: { player: true },
        });
    }
}
