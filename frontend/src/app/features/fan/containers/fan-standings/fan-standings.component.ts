import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FanFacade } from '../../fan.facade';

@Component({
    selector: 'app-fan-standings',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './fan-standings.component.html',
})
export class FanStandingsComponent implements OnInit {
    facade = inject(FanFacade);
    vm = this.facade.vm;

    ngOnInit() {
        this.facade.loadHome();
    }

    getGoalDiff(standing: { goalsFor: number; goalsAgainst: number }): string {
        const diff = standing.goalsFor - standing.goalsAgainst;
        return diff > 0 ? `+${diff}` : `${diff}`;
    }

    isPromotion(rank: number): boolean {
        return rank <= 2;
    }

    isRelegation(rank: number, total: number): boolean {
        return rank > total - 2;
    }

    getTeamInitials(name: string): string {
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 3);
    }
}
