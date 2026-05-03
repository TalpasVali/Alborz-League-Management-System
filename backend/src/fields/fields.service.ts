import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { CreateFieldDto } from './dto/create-field.dto';

@Injectable()
export class FieldsService {
    constructor(private prisma: PrismaService) { }

    create(createFieldDto: CreateFieldDto) {
        return this.prisma.field.create({
            data: createFieldDto,
        });
    }

    findAll() {
        return this.prisma.field.findMany({
            orderBy: { name: 'asc' }
        });
    }

    findOne(id: number) {
        return this.prisma.field.findUnique({
            where: { id }
        });
    }

    async update(id: number, updateData: any) {
        const field = await this.findOne(id);
        if (!field) throw new NotFoundException('Field not found');

        return this.prisma.field.update({
            where: { id },
            data: updateData
        });
    }

    async remove(id: number) {
        const field = await this.findOne(id);
        if (!field) throw new NotFoundException('Field not found');

        await this.prisma.field.delete({
            where: { id }
        });
        return { deleted: true };
    }
}
