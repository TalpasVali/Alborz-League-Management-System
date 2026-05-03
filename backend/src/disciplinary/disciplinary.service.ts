import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { EventType, MatchStatus } from '@prisma/client';

@Injectable()
export class DisciplinaryService {
    private readonly logger = new Logger(DisciplinaryService.name);

    constructor(private prisma: PrismaService) { }

    async recalculateSuspensions(playerId: number) {
        const player = await this.prisma.player.findUnique({
            where: { id: playerId }
        });

        if (!player) return;

        const season = await this.prisma.season.findFirst({
            where: { isActive: true },
        });

        if (!season) return;

        // Thresholds configured by admin per season
        const thresholds = season.yellowCardThresholds;
        if (!thresholds || thresholds.length === 0) {
            this.logger.warn(`Season ${season.id} has no yellowCardThresholds configured. Skipping yellow card suspension check.`);
            return;
        }

        // Count yellow cards for this player in the current season (only in validated matches)
        const yellowCards = await this.prisma.matchEvent.count({
            where: {
                playerId,
                type: EventType.YELLOW_CARD,
                match: {
                    series: {
                        seasonId: season.id
                    },
                    status: MatchStatus.VALIDATED
                }
            }
        });

        // Count how many yellow card suspensions we SHOULD have
        let expectedYellowSuspensions = 0;
        const sortedThresholds = [...thresholds].sort((a, b) => a - b);
        for (const t of sortedThresholds) {
            if (yellowCards >= t) expectedYellowSuspensions++;
            else break;
        }

        const existingYellowSuspensions = await this.prisma.suspension.findMany({
            where: {
                playerId,
                seasonId: season.id,
                reason: { contains: 'galbene' }
            },
            orderBy: { createdAt: 'desc' }
        });

        if (expectedYellowSuspensions > existingYellowSuspensions.length) {
            const nextThreshold = sortedThresholds[existingYellowSuspensions.length];
            await this.prisma.suspension.create({
                data: {
                    playerId,
                    seasonId: season.id,
                    reason: `${nextThreshold} cartonașe galbene`,
                    matchesCount: 1,
                    isServed: false
                }
            });
            await this.updatePlayerSuspensionStatus(playerId, true);
        } else if (expectedYellowSuspensions < existingYellowSuspensions.length) {
            // Cleanup logic (if a card was deleted and now we have fewer suspensions expected)
            // We should delete the most recent unserved auto-generated suspensions
            const suspensionsToDeleteCount = existingYellowSuspensions.length - expectedYellowSuspensions;
            let deletedCount = 0;
            
            for (const susp of existingYellowSuspensions) {
                if (deletedCount >= suspensionsToDeleteCount) break;
                
                // Only delete if it hasn't been served yet
                if (!susp.isServed) {
                    await this.prisma.suspension.delete({ where: { id: susp.id } });
                    deletedCount++;
                }
            }
            
            // Re-check overall active suspensions to update player status
            const remainingActive = await this.prisma.suspension.count({
                where: {
                    playerId,
                    isServed: false
                }
            });
            if (remainingActive === 0) {
                await this.updatePlayerSuspensionStatus(playerId, false);
            }
        }

        // Logic for Red Cards (1 red = 1 suspension if not already created)
        const redCards = await this.prisma.matchEvent.findMany({
            where: {
                playerId,
                type: EventType.RED_CARD,
                match: {
                    status: MatchStatus.VALIDATED,
                    series: {
                        seasonId: season.id
                    }
                }
            }
        });

        for (const red of redCards) {
            const exists = await this.prisma.suspension.findFirst({
                where: {
                    playerId,
                    matchId: red.matchId,
                    reason: { contains: 'roșu' }
                }
            });

            if (!exists) {
                await this.prisma.suspension.create({
                    data: {
                        playerId,
                        matchId: red.matchId,
                        seasonId: season.id,
                        reason: 'Cartonaș roșu',
                        matchesCount: 1,
                        isServed: false
                    }
                });
                await this.updatePlayerSuspensionStatus(playerId, true);
            }
        }
    }

    async serveSuspensions(matchId: number) {
        const match = await this.prisma.match.findUnique({
            where: { id: matchId },
            include: {
                homeTeam: { include: { players: true } },
                awayTeam: { include: { players: true } }
            }
        });

        if (!match) return;

        const allPlayers = [...match.homeTeam.players, ...match.awayTeam.players];
        const playerIds = allPlayers.map(p => p.id);

        // Find active suspensions for these players
        const activeSuspensions = await this.prisma.suspension.findMany({
            where: {
                playerId: { in: playerIds },
                isServed: false,
                // A suspension is served if it wasn't triggered in THIS match
                NOT: { matchId: matchId }
            }
        });

        for (const suspension of activeSuspensions) {
            const newMatchesCount = suspension.matchesCount - 1;

            await this.prisma.suspension.update({
                where: { id: suspension.id },
                data: {
                    matchesCount: newMatchesCount,
                    isServed: newMatchesCount <= 0
                }
            });

            // Re-check if player has any other active suspensions
            const remainingActive = await this.prisma.suspension.count({
                where: {
                    playerId: suspension.playerId,
                    isServed: false
                }
            });

            if (remainingActive === 0) {
                await this.updatePlayerSuspensionStatus(suspension.playerId, false);
            }
        }
    }

    private async updatePlayerSuspensionStatus(playerId: number, isSuspended: boolean) {
        await this.prisma.player.update({
            where: { id: playerId },
            data: { isSuspended }
        });
    }

    async getActiveSuspensions() {
        const activeSeason = await this.prisma.season.findFirst({
            where: { isActive: true },
        });

        const where: any = { isServed: false };

        if (activeSeason) {
            where.seasonId = activeSeason.id;
        }

        return this.prisma.suspension.findMany({
            where,
            include: {
                player: {
                    include: { team: true }
                },
                match: true,
                season: true
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getSuspensionById(id: number) {
        return this.prisma.suspension.findUnique({
            where: { id },
            include: {
                player: {
                    include: { team: true }
                },
                match: true,
                season: true
            }
        });
    }

    async getAllSuspensions(filters?: {
        seasonId?: number;
        isServed?: boolean;
        playerId?: number;
        teamId?: number;
        page?: number;
        limit?: number;
    }) {
        const where: any = {};
        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;

        if (filters?.isServed !== undefined) {
            where.isServed = filters.isServed;
        }

        if (filters?.playerId) {
            where.playerId = filters.playerId;
        }

        if (filters?.teamId) {
            where.player = { teamId: filters.teamId };
        }

        if (filters?.seasonId) {
            where.seasonId = filters.seasonId;
        }

        const [data, total] = await Promise.all([
            this.prisma.suspension.findMany({
                where,
                include: {
                    player: {
                        include: {
                            team: {
                                include: { series: true }
                            }
                        }
                    },
                    match: true
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.suspension.count({ where }),
        ]);

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async createSuspension(dto: {
        playerId: number;
        matchId?: number;
        seasonId?: number;
        reason: string;
        matchesCount?: number;
    }) {
        // Auto-detect active season if not provided
        let seasonId = dto.seasonId;
        if (!seasonId) {
            const activeSeason = await this.prisma.season.findFirst({
                where: { isActive: true },
            });
            seasonId = activeSeason?.id;
        }

        const suspension = await this.prisma.suspension.create({
            data: {
                playerId: dto.playerId,
                matchId: dto.matchId,
                seasonId,
                reason: dto.reason,
                matchesCount: dto.matchesCount ?? 1,
                isServed: false,
            },
            include: {
                player: {
                    include: { team: true }
                },
                match: true,
            },
        });

        await this.updatePlayerSuspensionStatus(dto.playerId, true);
        this.logger.log(`Manual suspension created for player ${dto.playerId}: ${dto.reason}`);

        return suspension;
    }

    async updateSuspension(id: number, dto: {
        reason?: string;
        matchesCount?: number;
        isServed?: boolean;
    }) {
        const suspension = await this.prisma.suspension.update({
            where: { id },
            data: {
                reason: dto.reason,
                matchesCount: dto.matchesCount,
                isServed: dto.isServed,
            },
            include: {
                player: {
                    include: { team: true }
                },
                match: true,
            },
        });

        // If marked as served, re-check player suspension status
        if (dto.isServed !== undefined) {
            const remainingActive = await this.prisma.suspension.count({
                where: {
                    playerId: suspension.playerId,
                    isServed: false,
                },
            });
            await this.updatePlayerSuspensionStatus(
                suspension.playerId,
                remainingActive > 0,
            );
        }

        return suspension;
    }

    async deleteSuspension(id: number) {
        const suspension = await this.prisma.suspension.delete({
            where: { id },
        });

        // Re-check if player still has active suspensions
        const remainingActive = await this.prisma.suspension.count({
            where: {
                playerId: suspension.playerId,
                isServed: false,
            },
        });
        await this.updatePlayerSuspensionStatus(
            suspension.playerId,
            remainingActive > 0,
        );

        this.logger.log(`Suspension ${id} deleted for player ${suspension.playerId}`);
        return suspension;
    }
}
