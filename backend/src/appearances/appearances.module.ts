import { Module } from '@nestjs/common';
import { AppearancesService } from './appearances.service';
import { AppearancesController } from './appearances.controller';
import { PrismaModule } from '../core/prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    providers: [AppearancesService],
    controllers: [AppearancesController],
    exports: [AppearancesService],
})
export class AppearancesModule { }
