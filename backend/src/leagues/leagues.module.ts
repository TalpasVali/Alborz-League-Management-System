import { Module } from '@nestjs/common';
import { LeaguesService } from './leagues.service';
import { LeaguesController } from './leagues.controller';
import { PrismaModule } from 'src/core/prisma/prisma.module';
import { SeasonTransitionService } from './season-transition.service';

@Module({
  imports: [PrismaModule],
  controllers: [LeaguesController],
  providers: [LeaguesService, SeasonTransitionService],
})
export class LeaguesModule { }
