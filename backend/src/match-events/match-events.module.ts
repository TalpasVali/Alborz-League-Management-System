import { Module } from '@nestjs/common';
import { MatchEventsService } from './match-events.service';
import { MatchEventsController } from './match-events.controller';
import { PrismaModule } from '../core/prisma/prisma.module';
import { DisciplinaryModule } from '../disciplinary/disciplinary.module';

@Module({
    imports: [PrismaModule, DisciplinaryModule],
    providers: [MatchEventsService],
    controllers: [MatchEventsController],
})
export class MatchEventsModule { }
