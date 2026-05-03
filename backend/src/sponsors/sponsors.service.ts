import { Injectable } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import { CreateSponsorDto } from './dto/create-sponsor.dto';

@Injectable()
export class SponsorsService {
    constructor(private prisma: PrismaService) { }

    create(dto: CreateSponsorDto) {
        return this.prisma.sponsor.create({
            data: dto
        });
    }

    findAll() {
        return this.prisma.sponsor.findMany();
    }

    findOne(id: number) {
        return this.prisma.sponsor.findUnique({
            where: { id }
        });
    }

    update(id: number, dto: Partial<CreateSponsorDto>) {
        return this.prisma.sponsor.update({
            where: { id },
            data: dto
        });
    }

    remove(id: number) {
        return this.prisma.sponsor.delete({
            where: { id }
        });
    }
}
