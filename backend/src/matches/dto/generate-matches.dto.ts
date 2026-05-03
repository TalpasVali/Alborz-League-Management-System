import { IsInt, IsNotEmpty, IsISO8601, IsArray, IsOptional, IsString } from 'class-validator';

export class GenerateMatchesDto {
    @IsInt()
    @IsNotEmpty()
    seriesId: number;

    @IsISO8601()
    @IsNotEmpty()
    startDate: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    blackoutDates?: string[];

    @IsOptional()
    @IsString()
    mode?: string;

    @IsOptional()
    @IsInt()
    startHour?: number;

    @IsOptional()
    @IsInt()
    alternateStartHour?: number;
}
