import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { CreateTransferWindowDto } from './dto/create-transfer-window.dto';

@Injectable()
export class TransfersService {
    constructor(private prisma: PrismaService) { }

    async createTransferRequest(buyerTeamId: number, dto: CreateTransferDto) {
        // 1. Find player and their current team
        const player = await this.prisma.player.findUnique({
            where: { id: dto.playerId },
            include: { team: { include: { series: true } } }
        });

        if (!player) throw new BadRequestException('Player not found');
        if (player.teamId === buyerTeamId) throw new BadRequestException('Player already belongs to your team');

        // 2. Window validation (simplified stage logic)
        const series = player.team.series;
        const currentRound = series.totalRounds > 0 ? (await this.getCurrentRound(series.id)) : 0;
        const midRound = series.totalRounds / 2;

        // Allowed in specific windows (7-8 or 7-8 of second half)
        const isInsideWindow = (currentRound === 7 || currentRound === 8 ||
            currentRound === (midRound + 7) || currentRound === (midRound + 8));

        if (!isInsideWindow) {
            throw new BadRequestException('Transfer window is closed for this division.');
        }

        // 3. Limit check (Max 3 from same team)
        const outgoingCount = await this.prisma.transferRequest.count({
            where: {
                fromTeamId: player.teamId!,
                toTeamId: buyerTeamId,
                status: { in: ['APPROVED', 'PENDING', 'WAITING_FOR_ADMIN'] },
            }
        });

        if (outgoingCount >= 3) {
            throw new BadRequestException('You cannot transfer more than 3 players from the same team in one window.');
        }

        // 4. Pending check
        const pending = await this.prisma.transferRequest.findFirst({
            where: {
                playerId: dto.playerId,
                status: { in: ['PENDING', 'WAITING_FOR_ADMIN'] }
            }
        });

        if (pending) throw new BadRequestException('This player has an active transfer request in progress.');

        // 5. Create request
        return this.prisma.transferRequest.create({
            data: {
                playerId: dto.playerId,
                fromTeamId: player.teamId!,
                toTeamId: buyerTeamId,
                status: 'PENDING'
            }
        });
    }

    private async getCurrentRound(seriesId: number): Promise<number> {
        const lastMatch = await this.prisma.match.findFirst({
            where: { seriesId, status: 'VALIDATED' },
            orderBy: { round: 'desc' }
        });
        return lastMatch ? lastMatch.round : 0;
    }

    // Step 2: Source Manager approves (Release)
    async releasePlayer(requestId: number, managerTeamId: number) {
        const request = await this.prisma.transferRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) throw new BadRequestException('Request not found');
        if (request.status !== 'PENDING') throw new BadRequestException('Current status does not allow release');
        if (request.fromTeamId !== managerTeamId) throw new BadRequestException('You can only release players from your team');

        return this.prisma.transferRequest.update({
            where: { id: requestId },
            data: { status: 'WAITING_FOR_ADMIN' }
        });
    }

    // Step 3: Admin Finalizes
    async finalizeTransfer(requestId: number) {
        const request = await this.prisma.transferRequest.findUnique({
            where: { id: requestId },
            include: {
                player: true,
                toTeam: { include: { series: { include: { season: true } } } }
            }
        });

        if (!request) throw new BadRequestException('Transfer request not found');
        if (request.status !== 'WAITING_FOR_ADMIN') {
            throw new BadRequestException('Transfer must be released by source team manager before admin approval.');
        }

        // Check squad limit for buyer team
        const squadCount = await this.prisma.player.count({
            where: { teamId: request.toTeamId }
        });

        const maxLimit = request.toTeam.series.season.maxSquadSize || 25;
        if (squadCount >= maxLimit) {
            throw new BadRequestException(`Target team ${request.toTeam.name} has reached its maximum squad size of ${maxLimit}`);
        }

        // Atomic Transaction: Move Player + Approve Request
        return await this.prisma.$transaction(async (tx) => {
            await tx.player.update({
                where: { id: request.playerId },
                data: { teamId: request.toTeamId }
            });

            return await tx.transferRequest.update({
                where: { id: requestId },
                data: {
                    status: 'APPROVED',
                    processedDate: new Date()
                }
            });
        });
    }

    async rejectTransfer(requestId: number, teamId?: number, isAdmin: boolean = false) {
        const request = await this.prisma.transferRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) throw new BadRequestException('Request not found');

        // Security: only source manager or admin can reject
        if (!isAdmin && request.fromTeamId !== teamId) {
            throw new BadRequestException('Unauthorized to reject this transfer');
        }

        return this.prisma.transferRequest.update({
            where: { id: requestId },
            data: {
                status: 'REJECTED',
                processedDate: new Date()
            }
        });
    }

    async getIncomingRequests(teamId: number) {
        return this.prisma.transferRequest.findMany({
            where: { fromTeamId: teamId, status: 'PENDING' },
            include: {
                player: true,
                toTeam: true
            }
        });
    }

    async getSentRequests(teamId: number) {
        return this.prisma.transferRequest.findMany({
            where: { toTeamId: teamId },
            include: {
                player: true,
                fromTeam: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async getAdminPendingList() {
        return this.prisma.transferRequest.findMany({
            where: { status: 'WAITING_FOR_ADMIN' },
            include: {
                player: true,
                fromTeam: true,
                toTeam: true
            }
        });
    }

    async createWindow(dto: CreateTransferWindowDto) {
        return this.prisma.transferWindow.create({
            data: dto
        });
    }

    async getWindows(seasonId: number) {
        return this.prisma.transferWindow.findMany({
            where: { seasonId }
        });
    }
}
