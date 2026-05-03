import { Controller, Get, Post, Patch, Delete, Query, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { DisciplinaryService } from './disciplinary.service';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('disciplinary')
export class DisciplinaryController {
    constructor(private readonly disciplinaryService: DisciplinaryService) { }

    @Get()
    @UseGuards(JwtGuard)
    getAllSuspensions(
        @Query('seasonId') seasonId?: string,
        @Query('isServed') isServed?: string,
        @Query('playerId') playerId?: string,
        @Query('teamId') teamId?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.disciplinaryService.getAllSuspensions({
            seasonId: seasonId ? +seasonId : undefined,
            isServed: isServed !== undefined ? isServed === 'true' : undefined,
            playerId: playerId ? +playerId : undefined,
            teamId: teamId ? +teamId : undefined,
            page: page ? +page : 1,
            limit: limit ? +limit : 20,
        });
    }

    @Get('active')
    @UseGuards(JwtGuard)
    getActiveSuspensions() {
        return this.disciplinaryService.getActiveSuspensions();
    }

    // Public endpoint for the fan portal (no guard needed for transparency)
    @Get('public')
    getPublicSuspensions() {
        return this.disciplinaryService.getActiveSuspensions();
    }

    @Get(':id')
    @UseGuards(JwtGuard)
    getSuspensionById(@Param('id', ParseIntPipe) id: number) {
        return this.disciplinaryService.getSuspensionById(id);
    }

    @Post()
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    createSuspension(
        @Body() dto: { playerId: number; matchId?: number; reason: string; matchesCount?: number },
    ) {
        return this.disciplinaryService.createSuspension(dto);
    }

    @Patch(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    updateSuspension(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: { reason?: string; matchesCount?: number; isServed?: boolean },
    ) {
        return this.disciplinaryService.updateSuspension(id, dto);
    }

    @Delete(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    deleteSuspension(@Param('id', ParseIntPipe) id: number) {
        return this.disciplinaryService.deleteSuspension(id);
    }
}
