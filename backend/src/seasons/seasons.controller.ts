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
import { SeasonsService } from './seasons.service';
import { CreateSeasonDto } from './dto/create-season.dto';
import { UpdateSeasonDto } from './dto/update-season.dto';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('leagues/:leagueId/seasons')
@UseGuards(JwtGuard, RolesGuard)
export class SeasonsController {
  constructor(private readonly seasonsService: SeasonsService) { }

  @Post()
  @Roles(Role.ADMIN)
  create(
    @Param('leagueId', ParseIntPipe) leagueId: number,
    @Body() dto: any,
  ) {
    return this.seasonsService.create(leagueId, dto);
  }

  @Get()
  findAll(@Param('leagueId', ParseIntPipe) leagueId: number) {
    return this.seasonsService.findAll(leagueId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.seasonsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: any,
  ) {
    return this.seasonsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.seasonsService.remove(id);
  }
}
