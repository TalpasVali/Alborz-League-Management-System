import { Controller, Get, Post, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { StandingsService } from './standings.service';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('standings')
export class StandingsController {
    constructor(private readonly standingsService: StandingsService) { }

    @Get(':seriesId')
    getBySeries(@Param('seriesId', ParseIntPipe) seriesId: number) {
        return this.standingsService.getBySeries(seriesId);
    }

    @Post(':seriesId/recalculate')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.MANAGER)
    recalculate(@Param('seriesId', ParseIntPipe) seriesId: number) {
        return this.standingsService.recalculate(seriesId);
    }
}
