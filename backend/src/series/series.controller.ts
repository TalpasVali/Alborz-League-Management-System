import {
  Controller,
  Post,
  Body,
  UseGuards,
  Param,
  ParseIntPipe,
  Get,
  Patch,
  Delete,
} from '@nestjs/common';
import { SeriesService } from './series.service';
import { CreateSeriesDto } from './dto/create-series.dto';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('series')
@UseGuards(JwtGuard, RolesGuard)
export class SeriesController {
  constructor(private readonly seriesService: SeriesService) { }

  @Post('season/:seasonId')
  @Roles(Role.ADMIN)
  create(
    @Param('seasonId', ParseIntPipe) seasonId: number,
    @Body() dto: any,
  ) {
    return this.seriesService.create(seasonId, dto);
  }

  @Get('season/:seasonId')
  findAll(@Param('seasonId', ParseIntPipe) seasonId: number) {
    return this.seriesService.findAll(seasonId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.seriesService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSeriesDto: any,
  ) {
    return this.seriesService.update(id, updateSeriesDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.seriesService.remove(id);
  }
}
