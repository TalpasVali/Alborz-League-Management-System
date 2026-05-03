import { Component, inject, OnInit } from '@angular/core';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FanFacade } from '../../fan.facade';

@Component({
    selector: 'app-fan-team-profile',
    standalone: true,
    imports: [CommonModule, RouterModule, AvatarComponent],
    templateUrl: './fan-team-profile.component.html',
})
export class FanTeamProfileComponent implements OnInit {
    facade = inject(FanFacade);
    route = inject(ActivatedRoute);

    vm = this.facade.vm;

    ngOnInit() {
        this.route.params.subscribe(params => {
            const id = Number(params['id']);
            if (id) {
                this.facade.loadTeamDetails(id);
            }
        });
    }
}
