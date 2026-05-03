import { Controller, Post, Get, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AppearancesService } from './appearances.service';
import { SaveAppearancesDto } from './dto/save-appearances.dto';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('appearances')
export class AppearancesController {
    constructor(private readonly appearancesService: AppearancesService) { }

    @Post(':matchId')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.MANAGER)
    save(
        @Param('matchId', ParseIntPipe) matchId: number,
        @Body() dto: SaveAppearancesDto,
    ) {
        return this.appearancesService.saveAppearances(matchId, dto.playerIds);
    }

    @Get(':matchId')
    findByMatch(@Param('matchId', ParseIntPipe) matchId: number) {
        return this.appearancesService.findByMatch(matchId);
    }
}
