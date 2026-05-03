import { IsInt, IsNotEmpty, IsISO8601, IsOptional } from 'class-validator';

export class CreateMatchDto {
    @IsInt()
    @IsNotEmpty()
    seriesId: number;

    @IsInt()
    @IsNotEmpty()
    homeTeamId: number;

    @IsInt()
    @IsNotEmpty()
    awayTeamId: number;

    @IsISO8601()
    @IsNotEmpty()
    matchDate: string;

    @IsInt()
    @IsOptional()
    fieldId?: number;

    @IsInt()
    @IsOptional()
    round?: number;
}
