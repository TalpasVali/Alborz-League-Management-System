import { Component, inject, OnInit } from '@angular/core';
import { NgClass } from '@angular/common';
import { AdminFacade } from '../../facades/admin.facade';
import { StandingTableComponent } from '../../../../shared/components/standing-table/standing-table.component';
import { ToastStore } from '../../../../core/store/toast.store';

@Component({
    selector: 'app-admin-standings',
    standalone: true,
    imports: [StandingTableComponent, NgClass],
    templateUrl: './admin-standings.component.html'
})
export class AdminStandingsComponent implements OnInit {
    adminFacade = inject(AdminFacade);
    private toastStore = inject(ToastStore);
    vm = this.adminFacade.vm;

    ngOnInit(): void {
        this.adminFacade.loadDashboardData();
    }

    recalculateStandings(seriesId: number): void {
        this.adminFacade.recalculateStandings(seriesId).subscribe({
            next: () => this.toastStore.showToast('success', 'Success', 'Standings recalculated successfully'),
            error: (err: unknown) => this.toastStore.showToast('error', 'Error', (err as any).message)
        });
    }
}
