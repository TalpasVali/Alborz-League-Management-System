import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FanFacade } from '../../fan.facade';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-fan-matches',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './fan-matches.component.html',
  styleUrls: ['./fan-matches.component.scss']
})
export class FanMatchesComponent implements OnInit {
  private facade = inject(FanFacade);
  vm = this.facade.vm;

  ngOnInit() {
    this.facade.loadHome(); // Load matches via existing facade mechanism
  }

  getTeamInitials(name: string | null | undefined): string {
    if (!name) return '???';
    const cleanName = name.trim().toUpperCase();
    if (cleanName.length <= 3) return cleanName;
    return cleanName.substring(0, 3);
  }
}
