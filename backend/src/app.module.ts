import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { UploadModule } from './upload/upload.module';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './core/prisma/prisma.module';
import { LeaguesModule } from './leagues/leagues.module';
import { SeasonsModule } from './seasons/seasons.module';
import { SeriesModule } from './series/series.module';
import { TeamsModule } from './teams/teams.module';
import { PlayersModule } from './players/players.module';
import { MatchesModule } from './matches/matches.module';
import { FieldsModule } from './fields/fields.module';
import { MatchEventsModule } from './match-events/match-events.module';
import { StandingsModule } from './standings/standings.module';
import { DisciplinaryModule } from './disciplinary/disciplinary.module';
import { TransfersModule } from './transfers/transfers.module';
import { SponsorsModule } from './sponsors/sponsors.module';
import { NewsModule } from './news/news.module';
import { AppearancesModule } from './appearances/appearances.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    PrismaModule,
    LeaguesModule,
    SeasonsModule,
    SeriesModule,
    TeamsModule,
    PlayersModule,
    MatchesModule,
    FieldsModule,
    MatchEventsModule,
    StandingsModule,
    DisciplinaryModule,
    TransfersModule,
    SponsorsModule,
    NewsModule,
    AppearancesModule,
    UploadModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
