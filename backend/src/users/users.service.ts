import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../core/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        managedTeam: true,
      },
      orderBy: { createdAt: 'desc' }
    });
    // Remove passwords
    return users.map(u => {
      const { password, ...result } = u;
      return result;
    });
  }

  async getAllTeams() {
    return this.prisma.team.findMany({
      select: {
        id: true,
        name: true,
        managerId: true
      },
      orderBy: { name: 'asc' }
    });
  }

  async create(dto: any) {
    if (!dto.password) {
        throw new ForbiddenException('Password is required');
    }
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          role: dto.role || Role.SPECTATOR
        }
      });

      if (dto.role === Role.MANAGER && dto.managedTeamId) {
        await this.prisma.team.update({
          where: { id: parseInt(dto.managedTeamId, 10) },
          data: { managerId: user.id }
        });
      }

      const updatedUser = await this.prisma.user.findUnique({
        where: { id: user.id },
        include: { managedTeam: true }
      });

      const { password, ...result } = updatedUser!;
      return result;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ForbiddenException('Email is already taken');
      }
      throw error;
    }
  }

  async update(id: number, dto: any) {
    const userExists = await this.prisma.user.findUnique({ where: { id } });
    if (!userExists) throw new NotFoundException('User not found');

    const data: any = {
      email: dto.email,
      role: dto.role
    };

    if (dto.password) {
      const salt = await bcrypt.genSalt();
      data.password = await bcrypt.hash(dto.password, salt);
    }

    try {
      const user = await this.prisma.user.update({
        where: { id },
        data
      });

      if (dto.role === Role.MANAGER) {
        // Disconnect previous team
        await this.prisma.team.updateMany({
          where: { managerId: user.id },
          data: { managerId: null }
        });

        // Connect new team if provided
        if (dto.managedTeamId) {
          await this.prisma.team.update({
            where: { id: parseInt(dto.managedTeamId, 10) },
            data: { managerId: user.id }
          });
        }
      } else {
        // Remove team association if role is not manager
        await this.prisma.team.updateMany({
          where: { managerId: user.id },
          data: { managerId: null }
        });
      }

      const updatedUser = await this.prisma.user.findUnique({
        where: { id: user.id },
        include: { managedTeam: true }
      });

      const { password, ...result } = updatedUser!;
      return result;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ForbiddenException('Email is already taken');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const userExists = await this.prisma.user.findUnique({ where: { id } });
    if (!userExists) throw new NotFoundException('User not found');

    await this.prisma.user.delete({ where: { id } });
    return { deleted: true };
  }
}
