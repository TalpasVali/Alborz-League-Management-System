import { ThemeService } from './../../../../core/services/theme.service';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FanFacade } from '../../fan.facade';

@Component({
  selector: 'app-fan-player-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, AvatarComponent],
  templateUrl: './fan-player-profile.component.html',
  styleUrl: './fan-player-profile.component.scss',
})
export class FanPlayerProfileComponent implements OnInit, OnDestroy {
  facade = inject(FanFacade);
  route = inject(ActivatedRoute);
  themeService = inject(ThemeService);

  vm = this.facade.vm;

  ngOnInit() {
    this.route.params.subscribe((params) => {
      const teamId = Number(params['teamId']);
      const playerId = Number(params['playerId']);

      if (teamId && playerId) {
        this.facade.loadPlayerProfile(teamId, playerId);
      }
    });
    this.themeService.setTheme({
      navBg: 'rgba(18, 21, 8, 0.92)',
      primary: '#C8F906',
      scrollbarThumb: 'rgba(200, 249, 6, 0.5)',
      scrollbarThumbHover: 'rgba(200, 249, 6, 0.9)',
    });
  }
  ngOnDestroy() {
    this.themeService.setTheme({
      navBg: 'rgba(2, 6, 23, 0.92)',
      primary: '#0df259',
      scrollbarThumb: 'rgba(13, 242, 89, 0.5)',
      scrollbarThumbHover: 'rgba(13, 242, 89, 0.9)',
    });
  }
}
