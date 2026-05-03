import { IsString, IsNotEmpty } from 'class-validator';

export class SeasonTransitionDto {
    @IsString()
    @IsNotEmpty()
    nextSeasonName: string;
}
