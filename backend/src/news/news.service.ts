import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { PrismaService } from '../core/prisma/prisma.service';

@Injectable()
export class NewsService {
  constructor(private prisma: PrismaService) { }

  async create(createNewsDto: CreateNewsDto, authorId: number) {
    return this.prisma.news.create({
      data: {
        ...createNewsDto,
        authorId,
      },
    });
  }

  async findAllPublic() {
    return this.prisma.news.findMany({
      where: {
        isPublished: true,
      },
      orderBy: {
        publishedAt: 'desc',
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
          }
        }
      }
    });
  }

  async findAll() {
    return this.prisma.news.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const news = await this.prisma.news.findUnique({
      where: { id },
    });

    if (!news) {
      throw new NotFoundException(`News article #${id} not found`);
    }

    return news;
  }

  async update(id: number, updateNewsDto: UpdateNewsDto) {
    return this.prisma.news.update({
      where: { id },
      data: updateNewsDto,
    });
  }

  async remove(id: number) {
    return this.prisma.news.delete({
      where: { id },
    });
  }
}
