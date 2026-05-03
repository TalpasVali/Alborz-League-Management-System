import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { SponsorsService } from './sponsors.service';
import { CreateSponsorDto } from './dto/create-sponsor.dto';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('sponsors')
export class SponsorsController {
    constructor(private readonly sponsorsService: SponsorsService) { }

    @Post()
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    create(@Body() createSponsorDto: CreateSponsorDto) {
        return this.sponsorsService.create(createSponsorDto);
    }

    @Get()
    findAll() {
        return this.sponsorsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.sponsorsService.findOne(+id);
    }

    @Patch(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    update(@Param('id') id: string, @Body() updateSponsorDto: Partial<CreateSponsorDto>) {
        return this.sponsorsService.update(+id, updateSponsorDto);
    }

    @Delete(':id')
    @UseGuards(JwtGuard, RolesGuard)
    @Roles(Role.ADMIN)
    remove(@Param('id') id: string) {
        return this.sponsorsService.remove(+id);
    }
}
