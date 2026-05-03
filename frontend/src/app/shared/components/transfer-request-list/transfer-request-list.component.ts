import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { TransferRequest } from '../../../core/models/league-entities.model';

@Component({
    selector: 'app-transfer-request-list',
    standalone: true,
    imports: [CommonModule, DatePipe],
    templateUrl: './transfer-request-list.component.html'
})
export class TransferRequestListComponent {
    @Input({ required: true }) requests: TransferRequest[] = [];
    @Input() isLoading = false;

    @Output() approve = new EventEmitter<number>();
    @Output() reject = new EventEmitter<number>();

    onApprove(id: number) { this.approve.emit(id); }
    onReject(id: number) { this.reject.emit(id); }
}
