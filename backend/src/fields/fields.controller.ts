import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { FieldsService } from './fields.service';
import { CreateFieldDto } from './dto/create-field.dto';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('fields')
@UseGuards(JwtGuard, RolesGuard)
@Roles(Role.ADMIN)
export class FieldsController {
    constructor(private readonly fieldsService: FieldsService) { }

    @Post()
    create(@Body() createFieldDto: CreateFieldDto) {
        return this.fieldsService.create(createFieldDto);
    }

    @Get()
    findAll() {
        return this.fieldsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.fieldsService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() updateData: any) {
        return this.fieldsService.update(id, updateData);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.fieldsService.remove(id);
    }
}
