import { Module } from '@nestjs/common';
import { StandingsService } from './standings.service';
import { StandingsController } from './standings.controller';
import { PrismaModule } from '../core/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [StandingsService],
  controllers: [StandingsController],
  exports: [StandingsService],
})
export class StandingsModule { }
