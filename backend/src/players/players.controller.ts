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
import { PlayersService } from './players.service';
import { CreatePlayerDto } from './dto/create-player.dto';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorator/roles.decorator';

@Controller('teams/:teamId/players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) { }

  @Post()
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  create(
    @Param('teamId', ParseIntPipe) teamId: number,
    @Body() createPlayerDto: CreatePlayerDto,
  ) {
    return this.playersService.create(teamId, createPlayerDto);
  }

  @Get()
  findAll(@Param('teamId', ParseIntPipe) teamId: number) {
    return this.playersService.findAll(teamId);
  }

  @Get(':id')
  getProfile(@Param('id', ParseIntPipe) id: number) {
    return this.playersService.getProfile(id);
  }

  @Patch(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  update(@Param('id', ParseIntPipe) id: number, @Body() updatePlayerDto: any) {
    return this.playersService.update(id, updatePlayerDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.playersService.delete(id);
  }
}
