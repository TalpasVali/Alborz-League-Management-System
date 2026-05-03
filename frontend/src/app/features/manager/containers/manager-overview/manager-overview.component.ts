import { Component, inject, OnInit, computed } from '@angular/core';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ManagerFacade } from '../../manager.facade';

@Component({
    selector: 'app-manager-overview',
    standalone: true,
    imports: [CommonModule, RouterModule, DatePipe, AvatarComponent],
    templateUrl: './manager-overview.component.html'
})
export class ManagerOverviewComponent implements OnInit {
    facade = inject(ManagerFacade);
    vm = this.facade.vm;

    // Computed properties for the dashboard
    nextMatch = computed(() => {
        const matches = this.vm().matches;
        return matches
            .filter(m => m.status === 'SCHEDULED')
            .sort((a, b) => new Date(a.matchDate!).getTime() - new Date(b.matchDate!).getTime())[0];
    });

    stats = computed(() => {
        const squad = this.vm().squad;
        const suspended = squad.filter(p => p.isSuspended).length;
        return {
            totalPlayers: squad.length,
            activePlayers: squad.length - suspended,
            suspendedPlayers: suspended
        };
    });

    recentResults = computed(() => {
        const matches = this.vm().matches;
        return matches
            .filter(m => m.status === 'VALIDATED' || m.status === 'PLAYED')
            .sort((a, b) => new Date(b.matchDate!).getTime() - new Date(a.matchDate!).getTime())
            .slice(0, 5);
    });

    upcomingMatchesCount = computed(() => {
        if (this.vm().matchesStatus === 'loading') return '...';
        return this.vm().matches.filter(m => m.status === 'SCHEDULED' || m.status === 'LIVE').length;
    });

    ngOnInit() {
        this.facade.loadOverview();
    }

    getResultClass(match: any): string {
        // This is simple logic, real logic would check scores vs teamId
        // For now just dynamic colors
        if (match.status === 'PLAYED') return 'bg-yellow-500/20 text-yellow-500';
        return 'bg-green-500/20 text-green-500';
    }
}
