import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';

@Injectable()
export class SeasonTransitionService {
    constructor(private prisma: PrismaService) { }

    async previewTransition(currentSeasonId: number) {
        const season = await this.prisma.season.findUnique({
            where: { id: currentSeasonId },
            include: {
                series: {
                    include: {
                        standings: {
                            include: { team: true },
                            orderBy: { rank: 'asc' },
                        },
                    },
                },
            },
        });

        if (!season) throw new NotFoundException('Season not found');

        const movements = season.series.map((series) => {
            const topTeams = series.standings.slice(0, series.promotionCount);
            const bottomTeams = series.standings.slice(-series.relegationCount || undefined);

            // Playoffs are usually just below promotion or just above relegation
            // Let's assume they are just below promotion for now:
            const playoffTeams = series.standings.slice(
                series.promotionCount,
                series.promotionCount + series.playoffCount
            );

            return {
                seriesId: series.id,
                seriesName: series.name,
                level: series.level,
                promoted: topTeams.map((s) => ({ id: s.team.id, name: s.team.name, rank: s.rank })),
                relegated: bottomTeams.map((s) => ({ id: s.team.id, name: s.team.name, rank: s.rank })),
                playoffs: playoffTeams.map((s) => ({ id: s.team.id, name: s.team.name, rank: s.rank })),
                staying: series.standings
                    .filter(s =>
                        !topTeams.includes(s) &&
                        !bottomTeams.includes(s) &&
                        !playoffTeams.includes(s)
                    )
                    .map((s) => ({ id: s.team.id, name: s.team.name, rank: s.rank })),
            };
        });

        return movements;
    }

    async executeTransition(currentSeasonId: number, nextSeasonName: string) {
        const currentSeason = await this.prisma.season.findUnique({
            where: { id: currentSeasonId },
            include: { series: true },
        });

        if (!currentSeason) throw new NotFoundException('Season not found');

        // 1. Create the new season
        const nextSeason = await this.prisma.season.create({
            data: {
                name: nextSeasonName,
                leagueId: currentSeason.leagueId,
                isActive: true,
            },
        });

        // 2. Create the series in the new season (mirror structure)
        // We assume the structure (number of series and their levels) stays the same for now,
        // though this could be made more flexible.
        for (const oldSeries of currentSeason.series) {
            const newSeries = await this.prisma.series.create({
                data: {
                    name: oldSeries.name,
                    seasonId: nextSeason.id,
                    level: oldSeries.level,
                    promotionCount: oldSeries.promotionCount,
                    relegationCount: oldSeries.relegationCount,
                    playoffCount: oldSeries.playoffCount,
                },
            });

            // 3. Move teams. This is the tricky part. 
            // Teams move to a series in the new season based on their target level.
            // For simplicity, we'll find ALL teams that should be in a certain level
            // and distribute them among available series of that level.
        }

        // Actually, a more robust way is to collect all teams and their target levels first.
        const movements = await this.previewTransition(currentSeasonId);

        // Deactivate old season
        await this.prisma.season.update({
            where: { id: currentSeasonId },
            data: { isActive: false },
        });

        return { nextSeasonId: nextSeason.id };
    }
}
