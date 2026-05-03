import { Module } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { MatchesController } from './matches.controller';
import { PrismaModule } from '../core/prisma/prisma.module';
import { StandingsModule } from '../standings/standings.module';
import { DisciplinaryModule } from '../disciplinary/disciplinary.module';

@Module({
  imports: [PrismaModule, StandingsModule, DisciplinaryModule],
  providers: [MatchesService],
  controllers: [MatchesController],
})
export class MatchesModule { }
