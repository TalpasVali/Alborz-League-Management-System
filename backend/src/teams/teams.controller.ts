import {
  Controller,
  Post,
  Body,
  UseGuards,
  Param,
  ParseIntPipe,
  Get,
} from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorator/roles.decorator';

@Controller('series/:seriesId/teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) { }

  @Post()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(
    @Param('seriesId', ParseIntPipe) seriesId: number,
    @Body() createTeamDto: CreateTeamDto,
  ) {
    return this.teamsService.create(seriesId, createTeamDto);
  }

  @Get()
  findAll(@Param('seriesId', ParseIntPipe) seriesId: number) {
    return this.teamsService.findAll(seriesId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.teamsService.findOne(id);
  }
}
