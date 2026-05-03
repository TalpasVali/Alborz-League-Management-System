import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { CreateSeriesDto } from './dto/create-series.dto';

@Injectable()
export class SeriesService {
  constructor(private prisma: PrismaService) { }

  create(seasonId: number, dto: any) {
    return this.prisma.series.create({
      data: {
        name: dto.name,
        level: dto.level ? parseInt(dto.level.toString(), 10) : 1,
        promotionCount: dto.promotionCount ? parseInt(dto.promotionCount.toString(), 10) : 0,
        relegationCount: dto.relegationCount ? parseInt(dto.relegationCount.toString(), 10) : 0,
        playoffCount: dto.playoffCount ? parseInt(dto.playoffCount.toString(), 10) : 0,
        seasonId: seasonId,
      },
    });
  }

  findAll(seasonId: number) {
    return this.prisma.series.findMany({
      where: { seasonId },
      orderBy: { level: 'asc' },
      include: {
        teams: true,
        matches: true,
        stageTemplate: true
      },
    });
  }

  findOne(id: number) {
    return this.prisma.series.findUnique({
      where: { id },
      include: {
        teams: true,
        stageTemplate: true
      }
    });
  }

  async update(id: number, data: any) {
    const { stageTemplate, ...seriesData } = data;

    // Convert numeric fields
    const numericFields = ['level', 'promotionCount', 'relegationCount', 'playoffCount', 'totalRounds'];
    numericFields.forEach(field => {
      if (seriesData[field] !== undefined) {
        seriesData[field] = parseInt(seriesData[field].toString(), 10);
      }
    });

    // 1. Update basic series fields
    await this.prisma.series.update({
      where: { id },
      data: seriesData,
    });

    // 2. Handle StageTemplate sync (upsert)
    if (stageTemplate) {
      await this.prisma.stageTemplate.upsert({
        where: { seriesId: id },
        create: {
          ...stageTemplate,
          seriesId: id,
        },
        update: stageTemplate,
      });
    }

    return this.prisma.series.findUnique({
      where: { id },
      include: { stageTemplate: true, teams: true }
    });
  }

  async remove(id: number) {
    const series = await this.findOne(id);
    if (!series) throw new Error('Series not found');

    await this.prisma.series.delete({
      where: { id }
    });
    return { deleted: true };
  }
}
