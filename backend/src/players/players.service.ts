import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { CreatePlayerDto } from './dto/create-player.dto';
import { EventType } from '@prisma/client';

@Injectable()
export class PlayersService {
  constructor(private prisma: PrismaService) {}

  async create(teamId: number, createPlayerDto: CreatePlayerDto) {
    // Check squad limit
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: { series: { include: { season: true } } },
    });

    if (!team) throw new BadRequestException('Team not found');

    const squadCount = await this.prisma.player.count({
      where: { teamId },
    });

    const maxLimit = team.series.season.maxSquadSize || 25;
    if (squadCount >= maxLimit) {
      throw new BadRequestException(
        `Team has reached its maximum squad size of ${maxLimit} players`,
      );
    }

    try {
      return await this.prisma.player.create({
        data: {
          ...createPlayerDto,
          jerseyNumber: createPlayerDto.jerseyNumber
            ? Number(createPlayerDto.jerseyNumber)
            : undefined,
          teamId: teamId,
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new BadRequestException(
          'A player with this registration number already exists.',
        );
      }
      throw error;
    }
  }

  findAll(teamId: number) {
    return this.prisma.player.findMany({
      where: { teamId },
    });
  }

  async getProfile(playerId: number) {
    const player = await this.prisma.player.findUnique({
      where: { id: playerId },
      include: {
        team: {
          include: { series: { include: { season: true } } },
        },
        matchEvents: {
          include: { match: true },
        },
        appearances: {
          include: { match: { include: { homeTeam: true, awayTeam: true } } },
          orderBy: { match: { matchDate: 'desc' } },
        },
        suspensions: true,
      },
    });

    if (!player) return null;

    // Calculate aggregate stats
    const goals = player.matchEvents.filter(
      (e) => e.type === EventType.GOAL,
    ).length;
    const yellowCards = player.matchEvents.filter(
      (e) => e.type === EventType.YELLOW_CARD,
    ).length;
    const redCards = player.matchEvents.filter(
      (e) => e.type === EventType.RED_CARD,
    ).length;
    return {
      ...player,
      stats: {
        goals,
        yellowCards,
        redCards,
        matchesPlayed: player.appearances.length,
      },
    };
  }
  async update(id: number, updatePlayerDto: any) {
    return this.prisma.player.update({
      where: { id },
      data: updatePlayerDto,
    });
  }

  async delete(id: number) {
    return this.prisma.player.delete({
      where: { id },
    });
  }

  async searchPlayers(query: string) {
    const isNumeric = !isNaN(Number(query)) && query.trim() !== '';
    
    return this.prisma.player.findMany({
      where: {
        OR: [
          { firstName: { contains: query, mode: 'insensitive' } },
          { lastName: { contains: query, mode: 'insensitive' } },
          ...(isNumeric ? [{ jerseyNumber: Number(query) }] : [])
        ]
      },
      include: {
        team: true
      },
      take: 20
    });
  }
}
