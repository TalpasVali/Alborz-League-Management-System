import { Component, Input, Output, EventEmitter } from '@angular/core';
import { AvatarComponent } from '../avatar/avatar.component';
import { CommonModule } from '@angular/common';
import { Standing } from '../../../core/models/league-entities.model';

@Component({
    selector: 'app-standing-table',
    standalone: true,
    imports: [CommonModule, AvatarComponent],
    templateUrl: './standing-table.component.html',
})
export class StandingTableComponent {
    @Input({ required: true }) standings: Standing[] = [];
    @Input() isLoading = false;
    @Input() seriesName = '';

    @Output() recalculate = new EventEmitter<void>();

    onRecalculate() {
        this.recalculate.emit();
    }
}
