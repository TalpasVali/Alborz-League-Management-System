import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { CreateMatchEventDto } from './dto/create-match-event.dto';
import { EventType } from '@prisma/client';
import { DisciplinaryService } from '../disciplinary/disciplinary.service';

@Injectable()
export class MatchEventsService {
    constructor(
        private prisma: PrismaService,
        private disciplinaryService: DisciplinaryService
    ) { }

    async create(dto: CreateMatchEventDto) {
        const match = await this.prisma.match.findUnique({
            where: { id: dto.matchId },
        });

        if (!match) throw new NotFoundException('Match not found');

        const event = await this.prisma.matchEvent.create({
            data: {
                type: dto.type,
                minute: dto.minute,
                matchId: dto.matchId,
                playerId: dto.playerId,
            },
            include: { player: true },
        });

        if (dto.type === EventType.GOAL || dto.type === EventType.OWN_GOAL) {
            await this.updateMatchScore(dto.matchId);
        }

        return event;
    }

    async remove(id: number) {
        const event = await this.prisma.matchEvent.findUnique({
            where: { id },
        });

        if (!event) throw new NotFoundException('Event not found');

        await this.prisma.matchEvent.delete({
            where: { id },
        });

        if (event.type === EventType.GOAL || event.type === EventType.OWN_GOAL) {
            await this.updateMatchScore(event.matchId);
        }

        if (event.type === EventType.YELLOW_CARD || event.type === EventType.RED_CARD) {
            await this.disciplinaryService.recalculateSuspensions(event.playerId);
        }

        return { deleted: true };
    }

    private async updateMatchScore(matchId: number) {
        const events = await this.prisma.matchEvent.findMany({
            where: { matchId },
            include: { player: true },
        });

        const match = await this.prisma.match.findUnique({
            where: { id: matchId },
        });

        if (!match) return;

        let homeScore = 0;
        let awayScore = 0;

        for (const event of events) {
            if (event.type === EventType.GOAL) {
                if (event.player.teamId === match.homeTeamId) homeScore++;
                if (event.player.teamId === match.awayTeamId) awayScore++;
            } else if (event.type === EventType.OWN_GOAL) {
                if (event.player.teamId === match.homeTeamId) awayScore++;
                if (event.player.teamId === match.awayTeamId) homeScore++;
            }
        }

        await this.prisma.match.update({
            where: { id: matchId },
            data: {
                homeTeamScore: homeScore,
                awayTeamScore: awayScore,
            },
        });
    }

    findAll(matchId: number) {
        return this.prisma.matchEvent.findMany({
            where: { matchId },
            include: {
                player: true,
            },
            orderBy: {
                minute: 'asc',
            },
        });
    }
}
