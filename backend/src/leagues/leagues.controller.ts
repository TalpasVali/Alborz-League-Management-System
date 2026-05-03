import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LeaguesService } from './leagues.service';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorator/roles.decorator';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { CreateLeagueDto } from './dto/create-league.dto';
import { SeasonTransitionDto } from './dto/season-transition.dto';
import { SeasonTransitionService } from './season-transition.service';
import { Param, ParseIntPipe, Patch, Delete } from '@nestjs/common';

@Controller('leagues')
export class LeaguesController {
  constructor(
    private readonly leaguesService: LeaguesService,
    private readonly transitionService: SeasonTransitionService,
  ) { }

  @Post()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() createLeagueDto: CreateLeagueDto) {
    return this.leaguesService.create(createLeagueDto);
  }

  @Get()
  findAll() {
    return this.leaguesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.leaguesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() updateData: any) {
    return this.leaguesService.update(id, updateData);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.leaguesService.remove(id);
  }

  @Get('season/:id/preview')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN)
  previewTransition(@Param('id', ParseIntPipe) seasonId: number) {
    return this.transitionService.previewTransition(seasonId);
  }

  @Post('season/:id/transition')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN)
  executeTransition(
    @Param('id', ParseIntPipe) seasonId: number,
    @Body() dto: SeasonTransitionDto,
  ) {
    return this.transitionService.executeTransition(seasonId, dto.nextSeasonName);
  }
}
