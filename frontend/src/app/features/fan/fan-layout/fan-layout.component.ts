import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-fan-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './fan-layout.component.html',
})
export class FanLayoutComponent {
  themeService = inject(ThemeService);

  navLinks = [
    { path: 'home', label: 'Overview', icon: 'home' },
    { path: 'matches', label: 'Matches', icon: 'sports_soccer' },
    { path: 'standings', label: 'Standings', icon: 'format_list_numbered' },
    { path: 'disciplinary', label: 'Disciplinary', icon: 'gavel' },
  ];

  constructor() {}
}
