import { Controller, Post, Body, Patch, Param, ParseIntPipe, UseGuards, Get, Query, Delete } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { GenerateMatchesDto } from './dto/generate-matches.dto';
import { UpdateMatchStatusDto } from './dto/update-match-status.dto';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { MatchStatus, Role } from '@prisma/client';
import { CreateMatchDto } from './dto/create-match.dto';

@Controller('matches')
export class MatchesController {
    constructor(private readonly matchesService: MatchesService) { }

    @Post()
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.MANAGER)
    async create(@Body() dto: CreateMatchDto) {
        return this.matchesService.create(dto);
    }

    @Post('generate')
    async generate(@Body() dto: GenerateMatchesDto) {
        return this.matchesService.generateMatches(
            dto.seriesId, 
            new Date(dto.startDate), 
            dto.blackoutDates ?? [],
            dto.mode,
            dto.startHour,
            dto.alternateStartHour
        );
    }

    @Patch(':id/status')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.MANAGER)
    async updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateMatchStatusDto,
    ) {
        return this.matchesService.updateStatus(id, dto.status);
    }

    @Patch(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: any,
    ) {
        return this.matchesService.update(id, dto);
    }

    @Delete(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    async delete(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.matchesService.delete(id);
    }

    @Get()
    async findAll(
        @Query('status') status?: MatchStatus,
        @Query('seriesId') seriesId?: string,
        @Query('teamId') teamId?: string,
    ) {
        return this.matchesService.findAll({
            status,
            seriesId: seriesId ? parseInt(seriesId) : undefined,
            teamId: teamId ? parseInt(teamId) : undefined,
        });
    }
}
