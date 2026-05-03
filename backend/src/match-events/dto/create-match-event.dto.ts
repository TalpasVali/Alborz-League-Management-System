import { IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { EventType } from '@prisma/client';

export class CreateMatchEventDto {
    @IsEnum(EventType)
    @IsNotEmpty()
    type: EventType;

    @IsInt()
    @IsOptional()
    minute?: number;

    @IsInt()
    @IsNotEmpty()
    matchId: number;

    @IsInt()
    @IsNotEmpty()
    playerId: number;
}
