import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PlayersService } from './players.service';
import { JwtGuard } from '../auth/guard/jwt.guard';

@Controller('global/players')
export class PlayersGlobalController {
    constructor(private readonly playersService: PlayersService) {}

    @Get('search')
    @UseGuards(JwtGuard)
    async searchPlayers(@Query('q') q: string) {
        if (!q || q.length < 2) return [];
        return this.playersService.searchPlayers(q);
    }
}
