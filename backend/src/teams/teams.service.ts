import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) { }

  create(seriesId: number, createTeamDto: CreateTeamDto) {
    return this.prisma.team.create({
      data: {
        ...createTeamDto,
        seriesId: seriesId,
      },
    });
  }

  findAll(seriesId: number) {
    return this.prisma.team.findMany({
      where: { seriesId },
      include: {
        players: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.team.findUnique({
      where: { id },
      include: {
        players: {
          include: {
            suspensions: {
              where: { isServed: false }
            }
          },
          orderBy: {
            lastName: 'asc',
          },
        },
        standing: true,
        series: {
          include: {
            season: true,
          },
        },
      },
    });
  }
}
