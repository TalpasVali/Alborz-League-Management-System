import { Controller, Get, Post, Body, Delete, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { MatchEventsService } from './match-events.service';
import { CreateMatchEventDto } from './dto/create-match-event.dto';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('match-events')
export class MatchEventsController {
    constructor(private readonly matchEventsService: MatchEventsService) { }

    @Post()
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.MANAGER)
    create(@Body() dto: CreateMatchEventDto) {
        return this.matchEventsService.create(dto);
    }

    @Get(':matchId')
    findAll(@Param('matchId', ParseIntPipe) matchId: number) {
        return this.matchEventsService.findAll(matchId);
    }

    @Delete(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.MANAGER)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.matchEventsService.remove(id);
    }
}
