import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { MatchStatus } from '@prisma/client';

@Injectable()
export class StandingsService {
    constructor(private prisma: PrismaService) { }

    async getBySeries(seriesId: number) {
        const standings = await this.prisma.standing.findMany({
            where: { seriesId },
            include: { team: true },
            orderBy: [
                { points: 'desc' },
                { rank: 'asc' }, // Rank is calculated during recalculate
            ],
        });
        return standings;
    }

    async recalculate(seriesId: number) {
        const series = await this.prisma.series.findUnique({
            where: { id: seriesId },
            include: { teams: true },
        });

        if (!series) throw new NotFoundException('Series not found');

        const midRound = series.totalRounds / 2;

        const allMatches = await this.prisma.match.findMany({
            where: { seriesId },
            include: {
                events: {
                    include: { player: true }
                }
            },
        });

        const teamStats = new Map<number, any>();

        // Initialize stats for each team
        for (const team of series.teams) {
            teamStats.set(team.id, {
                id: team.id,
                played: 0,
                won: 0,
                drawn: 0,
                lost: 0,
                goalsFor: 0,
                goalsAgainst: 0,
                points: 0,
                fairPlayPoints: 0,
                status: team.status,
                disqualifiedRound: team.disqualifiedRound,
            });
        }

        // 1. Process matches based on Exclusion Rules
        for (const match of allMatches) {
            if (match.status !== MatchStatus.VALIDATED && !match.isForfeit) continue;

            const home = teamStats.get(match.homeTeamId);
            const away = teamStats.get(match.awayTeamId);
            if (!home || !away) continue;

            let hScore = match.homeTeamScore ?? 0;
            let aScore = match.awayTeamScore ?? 0;
            let skipMatch = false;

            // Handle Exclusion Tur/Retur
            const checkExclusion = (team: any, opponent: any, side: 'home' | 'away') => {
                if (team.status === 'EXCLUDED' || team.status === 'WITHDRAWN') {
                    const dqRound = team.disqualifiedRound ?? 0;
                    if (dqRound <= midRound) {
                        skipMatch = true; // Void all results
                    } else {
                        if (match.round > midRound) {
                            // Retur: opponent wins 3-0
                            if (side === 'home') { hScore = 0; aScore = 3; }
                            else { hScore = 3; aScore = 0; }
                        }
                    }
                }
            };

            checkExclusion(home, away, 'home');
            if (skipMatch) continue;
            checkExclusion(away, home, 'away');
            if (skipMatch) continue;

            // Update stats
            home.played++;
            away.played++;
            home.goalsFor += hScore;
            home.goalsAgainst += aScore;
            away.goalsFor += aScore;
            away.goalsAgainst += hScore;

            if (hScore > aScore) {
                home.won++; home.points += 3; away.lost++;
            } else if (hScore < aScore) {
                away.won++; away.points += 3; home.lost++;
            } else {
                home.drawn++; away.drawn++; home.points += 1; away.points += 1;
            }

            // Fair Play Points (Art. 9)
            // Yellow = 1p, Red = 3p
            match.events.forEach(event => {
                const eventTeamId = event.player.teamId;
                const stats = teamStats.get(eventTeamId);
                if (stats) {
                    if (event.type === 'YELLOW_CARD') {
                        stats.fairPlayPoints += 1;
                    } else if (event.type === 'RED_CARD') {
                        stats.fairPlayPoints += 3;
                    }
                }
            });
        }

        // 2. Tie-breakers: Sort by Points
        const teamsArray = Array.from(teamStats.values());

        // Helper for sorting
        const sortTeams = (group: any[]) => {
            return group.sort((a, b) => {
                if (b.points !== a.points) return b.points - a.points;

                // H2H (Direct Match) - Only if 2 teams are tied
                // For 3+ teams, would need a mini-league calc. 
                // Simplified H2H for now:
                const h2hMatches = allMatches.filter(m =>
                    (m.homeTeamId === a.id && m.awayTeamId === b.id) ||
                    (m.homeTeamId === b.id && m.awayTeamId === a.id)
                );
                if (h2hMatches.length > 0) {
                    let aH2HPoints = 0;
                    let bH2HPoints = 0;
                    h2hMatches.forEach(m => {
                        const mHomeScore = m.homeTeamScore ?? 0;
                        const mAwayScore = m.awayTeamScore ?? 0;
                        if (m.homeTeamId === a.id) {
                            if (mHomeScore > mAwayScore) aH2HPoints += 3;
                            else if (mHomeScore < mAwayScore) bH2HPoints += 3;
                            else { aH2HPoints++; bH2HPoints++; }
                        } else {
                            if (mHomeScore > mAwayScore) bH2HPoints += 3;
                            else if (mHomeScore < mAwayScore) aH2HPoints += 3;
                            else { aH2HPoints++; bH2HPoints++; }
                        }
                    });
                    if (bH2HPoints !== aH2HPoints) return bH2HPoints - aH2HPoints;
                }

                const gdA = a.goalsFor - a.goalsAgainst;
                const gdB = b.goalsFor - b.goalsAgainst;
                if (gdB !== gdA) return gdB - gdA;

                if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
                if (b.won !== a.won) return b.won - a.won;

                return a.fairPlayPoints - b.fairPlayPoints;
            });
        };

        const sortedTeams = sortTeams([...teamsArray]);

        // 3. Save to DB
        const updatePromises = sortedTeams.map((stats, index) => {
            const { id, ...cleanStats } = stats;
            // Remove extra fields not in DB
            delete cleanStats.status;
            delete cleanStats.disqualifiedRound;
            delete cleanStats.fairPlayPoints;

            return this.prisma.standing.upsert({
                where: { teamId: id },
                create: {
                    seriesId,
                    teamId: id,
                    ...cleanStats,
                    rank: index + 1,
                },
                update: {
                    ...cleanStats,
                    rank: index + 1,
                },
            });
        });

        await Promise.all(updatePromises);
        return this.getBySeries(seriesId);
    }
}
