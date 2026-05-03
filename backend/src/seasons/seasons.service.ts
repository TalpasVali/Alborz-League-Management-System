import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { CreateSeasonDto } from './dto/create-season.dto';
import { UpdateSeasonDto } from './dto/update-season.dto';

@Injectable()
export class SeasonsService {
  constructor(private prisma: PrismaService) { }

  create(leagueId: number, dto: any) {
    return this.prisma.season.create({
      data: {
        name: dto.name,
        maxSquadSize: dto.maxSquadSize ? parseInt(dto.maxSquadSize.toString(), 10) : 25,
        leagueId: leagueId,
      },
    });
  }

  findAll(leagueId: number) {
    return this.prisma.season.findMany({
      where: { leagueId },
      include: { series: true },
    });
  }

  findOne(id: number) {
    return this.prisma.season.findUnique({
      where: { id },
      include: { series: true }
    });
  }

  update(id: number, dto: any) {
    const updateData: any = { ...dto };
    if (updateData.maxSquadSize !== undefined) {
      updateData.maxSquadSize = parseInt(updateData.maxSquadSize.toString(), 10);
    }
    
    return this.prisma.season.update({
      where: { id },
      data: updateData
    });
  }

  async remove(id: number) {
    const season = await this.findOne(id);
    if (!season) throw new Error('Season not found');

    await this.prisma.season.delete({
      where: { id }
    });
    return { deleted: true };
  }
}
