import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateFieldDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    location?: string;
}
