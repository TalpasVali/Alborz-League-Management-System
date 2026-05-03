import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateSeasonDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsArray()
    @IsInt({ each: true })
    @IsOptional()
    yellowCardThresholds?: number[];

    @IsNumber()
    @IsOptional()
    maxSquadSize?: number;
}
