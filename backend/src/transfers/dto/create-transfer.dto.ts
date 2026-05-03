import { IsEnum, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateTransferDto {
    @IsNumber()
    @IsNotEmpty()
    playerId: number;

    @IsNumber()
    @IsNotEmpty()
    toTeamId: number;
}
