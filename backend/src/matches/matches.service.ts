import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { MatchStatus, Team, Prisma } from '@prisma/client';
import { StandingsService } from '../standings/standings.service';
import { CreateMatchDto } from './dto/create-match.dto';
import { DisciplinaryService } from '../disciplinary/disciplinary.service';

@Injectable()
export class MatchesService {
    constructor(
        private prisma: PrismaService,
        private standingsService: StandingsService,
        private disciplinaryService: DisciplinaryService,
    ) { }

    async generateMatches(
        seriesIdInput: any, 
        startDateInput: any, 
        blackoutDates: string[] = [],
        modeOverride?: string,
        startHourOverride?: number,
        alternateStartHourOverride?: number
    ) {
        try {
            const seriesId = Number(seriesIdInput);
            const startDate = new Date(startDateInput);

            if (isNaN(seriesId)) throw new BadRequestException('Invalid Series ID');
            if (isNaN(startDate.getTime())) throw new BadRequestException('Invalid Start Date');

            await this.prisma.match.deleteMany({ where: { seriesId } });
            const series = await (this.prisma.series as any).findUnique({
                where: { id: seriesId },
                include: { teams: true, stageTemplate: true },
            });

            if (!series) throw new NotFoundException('Series not found');
            if (series.teams.length < 2) throw new BadRequestException('Not enough teams to generate matches');

            const template = {
                mode: modeOverride || series.stageTemplate?.mode || 'SINGLE_FIELD',
                fieldsAllowed: series.stageTemplate?.fieldsAllowed || '',
                startHour: startHourOverride !== undefined ? startHourOverride : (series.stageTemplate?.startHour || 17),
                alternateStartHour: alternateStartHourOverride !== undefined ? alternateStartHourOverride : (series.stageTemplate?.alternateStartHour || startHourOverride || 17),
                slotDurationMinutes: series.stageTemplate?.slotDurationMinutes || 60
            };

            let availableFields: any[] = [];
            if (template.fieldsAllowed) {
                const fieldsAllowedIds = template.fieldsAllowed.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
                availableFields = await this.prisma.field.findMany({
                    where: { id: { in: fieldsAllowedIds } }
                });
            }

            if (availableFields.length === 0) {
                // If no template or no valid fields found, use ALL fields in the system
                availableFields = await this.prisma.field.findMany();
                if (availableFields.length === 0) throw new BadRequestException('No fields configured in the system');
            }

            let teams = [...series.teams];
            if (teams.length % 2 !== 0) {
                teams.push({ id: -1, name: 'Ghost' } as Team);
            }

            const numberOfTeams = teams.length;
            const totalRounds = numberOfTeams - 1;
            const allMatchesToCreate: Prisma.MatchCreateManyInput[] = [];

            const blackoutSet = new Set(blackoutDates.map(d => d.substring(0, 10)));
            const toDateStr = (d: Date) =>
                `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

            const turRoundDates: Date[] = [];
            let weekCursor = 0;
            for (let round = 0; round < totalRounds; round++) {
                const dayOffset = round % 2 === 0 ? 0 : 1;
                while (true) {
                    const candidate = new Date(startDate);
                    candidate.setDate(candidate.getDate() + weekCursor * 7 + dayOffset);
                    if (!blackoutSet.has(toDateStr(candidate))) {
                        turRoundDates.push(candidate);
                        weekCursor++;
                        break;
                    }
                    weekCursor++;
                }
            }

            const returRoundDates: Date[] = [];
            let returWeekCursor = weekCursor;
            for (let round = 0; round < totalRounds; round++) {
                const dayOffset = round % 2 === 0 ? 0 : 1;
                while (true) {
                    const candidate = new Date(startDate);
                    candidate.setDate(candidate.getDate() + returWeekCursor * 7 + dayOffset);
                    if (!blackoutSet.has(toDateStr(candidate))) {
                        returRoundDates.push(candidate);
                        returWeekCursor++;
                        break;
                    }
                    returWeekCursor++;
                }
            }

            let rotationIds = teams.map((t) => t.id);

            for (let round = 0; round < totalRounds; round++) {
                const roundBaseDate = new Date(turRoundDates[round]);
                
                // SLOT ROTATION: Alternate between Slot 1 and Slot 2
                const isAlternateRound = round % 2 !== 0;
                const currentStartHour = isAlternateRound ? template.alternateStartHour : template.startHour;
                roundBaseDate.setHours(currentStartHour, 0, 0, 0);

                const N = rotationIds.length;
                const pairings: { home: number, away: number }[] = [];
                for (let i = 0; i < N / 2; i++) {
                    const homeId = rotationIds[i];
                    const awayId = rotationIds[N - 1 - i];
                    if (homeId !== -1 && awayId !== -1) {
                        pairings.push({ home: homeId, away: awayId });
                    }
                }

                // Deterministic Shuffle of pairings for fair kickoff times
                const shuffledPairings = this.deterministicShuffle(pairings, round);

                // FIELD ROTATION: Pick the primary field for this round
                const roundFieldPrimary = availableFields[round % availableFields.length];
                const roundFieldSecondary = availableFields[(round + 1) % availableFields.length] || roundFieldPrimary;

                for (let i = 0; i < shuffledPairings.length; i++) {
                    let matchTime = new Date(roundBaseDate);
                    let fieldId: number;

                    if (template.mode === 'PARALLEL_FIELDS' && availableFields.length >= 2) {
                        // ACTUAL PARALLEL: Two fields, half the time
                        const slotIndex = Math.floor(i / 2);
                        const isSecondField = i % 2 !== 0;
                        fieldId = isSecondField ? roundFieldSecondary.id : roundFieldPrimary.id;
                        matchTime.setMinutes(matchTime.getMinutes() + slotIndex * template.slotDurationMinutes);
                    } else {
                        // SINGLE FIELD (or fallback if only 1 field available): Sequential timing
                        fieldId = roundFieldPrimary.id;
                        matchTime.setMinutes(matchTime.getMinutes() + i * template.slotDurationMinutes);
                    }

                    allMatchesToCreate.push({
                        round: round + 1,
                        status: MatchStatus.SCHEDULED,
                        matchDate: matchTime,
                        fieldId,
                        seriesId,
                        homeTeamId: shuffledPairings[i].home,
                        awayTeamId: shuffledPairings[i].away,
                        homeTeamScore: null,
                        awayTeamScore: null,
                    });
                }

                const last = rotationIds.pop();
                if (last !== undefined) rotationIds.splice(1, 0, last);
            }

            const turSnapshot = allMatchesToCreate.slice();
            for (const tm of turSnapshot) {
                const turRoundIndex = (tm.round as number) - 1;
                const returDate = new Date(returRoundDates[turRoundIndex]);
                // Preserve the rotated hour for the return leg too
                returDate.setHours(
                    (tm.matchDate as Date).getHours(),
                    (tm.matchDate as Date).getMinutes(),
                    0, 0
                );
                allMatchesToCreate.push({
                    ...tm,
                    round: (tm.round as number) + totalRounds,
                    matchDate: returDate,
                    homeTeamId: tm.awayTeamId,
                    awayTeamId: tm.homeTeamId,
                });
            }

            await (this.prisma.series as any).update({
                where: { id: seriesId },
                data: { totalRounds: totalRounds * 2 },
            });

            const result = await this.prisma.match.createMany({ data: allMatchesToCreate });

            return {
                message: `${result.count} matches generated successfully`,
                count: result.count
            };
        } catch (error) {
            console.error('MATCH GENERATION FAILED:', error);
            throw error;
        }
    }

    private deterministicShuffle(array: any[], seed: number) {
        const result = [...array];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.abs(Math.sin(seed + i)) * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    async updateStatus(id: number, status: MatchStatus) {
        const match = await this.prisma.match.findUnique({
            where: { id },
        });

        if (!match) throw new NotFoundException('Match not found');

        const updatedMatch = await this.prisma.match.update({
            where: { id },
            data: { status },
        });

        if (status === MatchStatus.VALIDATED && match.status !== MatchStatus.VALIDATED) {
            await this.standingsService.recalculate(match.seriesId);

            // 1. Mark existing suspensions as "served" for members of these teams
            await this.disciplinaryService.serveSuspensions(id);

            // 2. Recalculate new suspensions for all players receiving cards in this match
            const playersWithCards = await this.prisma.matchEvent.findMany({
                where: {
                    matchId: id,
                    type: { in: ['YELLOW_CARD', 'RED_CARD'] }
                },
                select: { playerId: true },
                distinct: ['playerId']
            });

            for (const item of playersWithCards) {
                await this.disciplinaryService.recalculateSuspensions(item.playerId);
            }
        }

        return updatedMatch;
    }

    async forfeitMatch(id: number, winnerTeamId: number) {
        const match = await this.prisma.match.findUnique({ where: { id } });
        if (!match) throw new NotFoundException('Match not found');

        const isHomeWinner = match.homeTeamId === winnerTeamId;

        const updatedMatch = await this.prisma.match.update({
            where: { id },
            data: {
                isForfeit: true,
                forfeitWinnerId: winnerTeamId,
                homeTeamScore: isHomeWinner ? 3 : 0,
                awayTeamScore: isHomeWinner ? 0 : 3,
                status: MatchStatus.VALIDATED,
            },
        });

        await this.standingsService.recalculate(match.seriesId);
        await this.disciplinaryService.serveSuspensions(id);
        return updatedMatch;
    }

    async create(dto: CreateMatchDto) {
        return this.prisma.match.create({
            data: {
                seriesId: dto.seriesId,
                homeTeamId: dto.homeTeamId,
                awayTeamId: dto.awayTeamId,
                matchDate: new Date(dto.matchDate),
                status: MatchStatus.SCHEDULED,
                fieldId: dto.fieldId,
                round: dto.round ?? 1, // Default to 1 if not provided
            },
            include: {
                homeTeam: true,
                awayTeam: true,
                field: true
            }
        });
    }

    async update(id: number, dto: any) {
        const match = await this.prisma.match.findUnique({ where: { id } });
        if (!match) throw new NotFoundException('Match not found');

        const updatedMatch = await this.prisma.match.update({
            where: { id },
            data: {
                ...dto,
                matchDate: dto.matchDate ? new Date(dto.matchDate) : undefined,
            },
            include: {
                homeTeam: true,
                awayTeam: true,
                field: true,
            }
        });

        // If score changed or was already validated, we might need a standings refresh
        // But for safety, if it's already in a state that affects standings, recalculate.
        if (updatedMatch.status === MatchStatus.VALIDATED || updatedMatch.isForfeit) {
            await this.standingsService.recalculate(updatedMatch.seriesId);
        }

        return updatedMatch;
    }

    async delete(id: number) {
        const match = await this.prisma.match.findUnique({ where: { id } });
        if (!match) throw new NotFoundException('Match not found');

        await this.prisma.match.delete({ where: { id } });

        // If it was played/validated, recalculate to be safe
        if (match.status === MatchStatus.VALIDATED || match.status === MatchStatus.PLAYED) {
            await this.standingsService.recalculate(match.seriesId);
        }

        return { deleted: true };
    }

    async findAll(filters: { status?: MatchStatus, seriesId?: number, teamId?: number }) {
        const where: any = {};
        if (filters.status) where.status = filters.status;
        if (filters.seriesId) where.seriesId = filters.seriesId;
        if (filters.teamId) {
            where.OR = [
                { homeTeamId: filters.teamId },
                { awayTeamId: filters.teamId }
            ];
        }

        return this.prisma.match.findMany({
            where,
            include: {
                homeTeam: true,
                awayTeam: true,
                field: true,
            },
            orderBy: {
                matchDate: 'asc',
            },
        });
    }
}
