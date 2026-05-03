import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLeagueDto } from './dto/create-league.dto';
import { PrismaService } from '../core/prisma/prisma.service';

@Injectable()
export class LeaguesService {
  constructor(private prisma: PrismaService) { }
  
  create(createLeagueDto: CreateLeagueDto) {
    return this.prisma.league.create({
      data: createLeagueDto,
    });
  }

  findAll() {
    return this.prisma.league.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        seasons: {
          orderBy: { createdAt: 'desc' },
          include: {
            series: {
              orderBy: { level: 'asc' },
              include: {
                teams: true,
                stageTemplate: true,
                standings: {
                  include: {
                    team: true
                  },
                  orderBy: {
                    rank: 'asc'
                  }
                }
              },
            },
          },
        },
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.league.findUnique({
      where: { id }
    });
  }

  async update(id: number, updateData: any) {
    const league = await this.findOne(id);
    if (!league) throw new NotFoundException('League not found');

    return this.prisma.league.update({
      where: { id },
      data: updateData
    });
  }

  async remove(id: number) {
    const league = await this.findOne(id);
    if (!league) throw new NotFoundException('League not found');

    await this.prisma.league.delete({
      where: { id }
    });
    return { deleted: true };
  }
}
