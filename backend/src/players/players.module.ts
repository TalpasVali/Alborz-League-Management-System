import { Module } from '@nestjs/common';
import { PlayersService } from './players.service';
import { PlayersController } from './players.controller';
import { PlayersGlobalController } from './players-global.controller';
import { PrismaModule } from 'src/core/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PlayersController, PlayersGlobalController],
  providers: [PlayersService],
})
export class PlayersModule {}
