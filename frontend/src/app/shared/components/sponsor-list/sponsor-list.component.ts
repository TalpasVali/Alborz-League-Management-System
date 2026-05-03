import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Sponsor } from '../../../core/models/league-entities.model';

@Component({
    selector: 'app-sponsor-list',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './sponsor-list.component.html'
})
export class SponsorListComponent {
    @Input({ required: true }) sponsors: Sponsor[] = [];
    @Input() isLoading = false;

    @Output() remove = new EventEmitter<number>();
    @Output() edit = new EventEmitter<Sponsor>();

    onRemove(id: number) { this.remove.emit(id); }
    onEdit(sponsor: Sponsor) { this.edit.emit(sponsor); }
}
