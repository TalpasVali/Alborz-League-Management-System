import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
    selector: 'app-suspension-list',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './suspension-list.component.html'
})
export class SuspensionListComponent {
    @Input({ required: true }) suspensions: any[] = [];
    @Input() isLoading = false;
    @Output() issueSanction = new EventEmitter<void>();
}
