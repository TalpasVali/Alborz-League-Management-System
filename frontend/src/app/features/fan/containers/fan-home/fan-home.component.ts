import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FanFacade } from '../../fan.facade';
import { Match } from '../../../../core/models/league-entities.model';

@Component({
    selector: 'app-fan-home',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './fan-home.component.html',
})
export class FanHomeComponent implements OnInit {
    private facade = inject(FanFacade);
    vm = this.facade.vm;

    // Default series ID (Liga 1) — in a real scenario this would come from route params or season config
    readonly DEFAULT_SERIES_ID = 1;

    ngOnInit() {
        this.facade.loadHome();
    }

    getTeamInitials(name: string): string {
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3);
    }

    getStatusLabel(match: Match): string {
        if (match.status === 'LIVE') return 'LIVE';
        if (match.status === 'SCHEDULED') return 'UPCOMING';
        return 'FT';
    }

    formatDate(date: string | Date): string {
        return new Date(date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    }
}
