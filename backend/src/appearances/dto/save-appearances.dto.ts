import { IsArray, IsInt } from 'class-validator';

export class SaveAppearancesDto {
    @IsArray()
    @IsInt({ each: true })
    playerIds: number[];
}
