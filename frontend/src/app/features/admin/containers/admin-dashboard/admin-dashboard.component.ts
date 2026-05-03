import { Component, inject } from '@angular/core';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminFacade } from '../../facades/admin.facade';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, AvatarComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent {
  private adminFacade = inject(AdminFacade);

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value;
    this.adminFacade.updateSearch(term);
  }

  openNewMatchDialog(): void {
    // Global dialog logic
  }
}
