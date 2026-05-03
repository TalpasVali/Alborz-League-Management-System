import { Controller, Post, Body, Get, Param, Patch, UseGuards, Request } from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { CreateTransferWindowDto } from './dto/create-transfer-window.dto';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { Role } from '@prisma/client';

@Controller('transfers')
@UseGuards(JwtGuard, RolesGuard)
export class TransfersController {
    constructor(private readonly transfersService: TransfersService) { }

    @Post('request')
    @Roles(Role.MANAGER)
    async createRequest(@Request() req: any, @Body() dto: CreateTransferDto) {
        const managerId = req.user.userId;
        const manager: any = await this.getManagerWithTeam(managerId);
        return this.transfersService.createTransferRequest(manager.managedTeam.id, dto);
    }

    @Get('incoming')
    @Roles(Role.MANAGER)
    async getIncoming(@Request() req: any) {
        const manager: any = await this.getManagerWithTeam(req.user.userId);
        return this.transfersService.getIncomingRequests(manager.managedTeam.id);
    }

    @Get('sent')
    @Roles(Role.MANAGER)
    async getSent(@Request() req: any) {
        const manager: any = await this.getManagerWithTeam(req.user.userId);
        return this.transfersService.getSentRequests(manager.managedTeam.id);
    }

    @Patch(':id/release')
    @Roles(Role.MANAGER)
    async release(@Request() req: any, @Param('id') id: string) {
        const manager: any = await this.getManagerWithTeam(req.user.userId);
        return this.transfersService.releasePlayer(+id, manager.managedTeam.id);
    }

    @Get('admin-pending')
    @Roles(Role.ADMIN)
    getAdminPending() {
        return this.transfersService.getAdminPendingList();
    }

    @Patch(':id/finalize')
    @Roles(Role.ADMIN)
    finalize(@Param('id') id: string) {
        return this.transfersService.finalizeTransfer(+id);
    }

    @Patch(':id/reject')
    @Roles(Role.ADMIN, Role.MANAGER)
    async reject(@Request() req: any, @Param('id') id: string) {
        const isAdmin = req.user.role === Role.ADMIN;
        let teamId = undefined;
        if (!isAdmin) {
            const manager: any = await this.getManagerWithTeam(req.user.userId);
            teamId = manager.managedTeam.id;
        }
        return this.transfersService.rejectTransfer(+id, teamId, isAdmin);
    }

    private async getManagerWithTeam(userId: number) {
        const user = await (this.transfersService as any).prisma.user.findUnique({
            where: { id: userId },
            include: { managedTeam: true }
        });
        if (!user?.managedTeam) throw new Error('You do not manage any team');
        return user;
    }

    @Post('windows')
    @Roles(Role.ADMIN)
    createWindow(@Body() dto: CreateTransferWindowDto) {
        return this.transfersService.createWindow(dto);
    }

    @Get('windows/:seasonId')
    getWindows(@Param('seasonId') seasonId: string) {
        return this.transfersService.getWindows(+seasonId);
    }
}
