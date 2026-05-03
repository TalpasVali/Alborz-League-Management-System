import { IsNotEmpty, IsOptional, IsString, IsUrl, IsBoolean } from 'class-validator';

export class CreateSponsorDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsUrl()
    @IsNotEmpty()
    logoUrl: string;

    @IsUrl()
    @IsOptional()
    website?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
