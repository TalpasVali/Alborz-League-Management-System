import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-auth-layout',
    standalone: true,
    imports: [RouterOutlet],
    templateUrl: './auth-layout.component.html',
})
export class AuthLayoutComponent {
    stats = [
        { value: '12+', label: 'Teams' },
        { value: '320+', label: 'Players' },
        { value: '2', label: 'Divisions' },
    ];
}
