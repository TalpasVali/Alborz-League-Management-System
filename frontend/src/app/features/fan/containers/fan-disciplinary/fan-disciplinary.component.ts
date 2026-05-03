import { ThemeService } from './../../../../core/services/theme.service';
import { Component, inject, OnDestroy, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FanFacade } from '../../fan.facade';
import { Suspension } from '../../../../core/models/league-entities.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-fan-disciplinary',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './fan-disciplinary.component.html',
  // styles: [':host { display: block; background: #221010; min-height: 100%; }']
})
export class FanDisciplinaryComponent implements OnInit, OnDestroy {
  facade = inject(FanFacade);
  vm = this.facade.vm;
  themeService = inject(ThemeService);

  // Pagination Signals
  currentPage = signal(1);
  pageSize = signal(10);

  constructor() {
    effect(() => {
      const suspensions = this.vm().filteredSuspensions;
      if (suspensions) {
        const maxPage = Math.ceil(suspensions.length / this.pageSize()) || 1;
        if (this.currentPage() > maxPage) {
          this.currentPage.set(1);
        }
      }
    }, { allowSignalWrites: true });
  }

  paginatedSuspensions = computed(() => {
    const suspensions = this.vm().filteredSuspensions;
    if (!suspensions) return [];
    
    const startIndex = (this.currentPage() - 1) * this.pageSize();
    return suspensions.slice(startIndex, startIndex + this.pageSize());
  });

  totalPages = computed(() => {
    const suspensions = this.vm().filteredSuspensions;
    return Math.ceil((suspensions?.length || 0) / this.pageSize()) || 1;
  });

  pagesArray = computed(() => {
    return Array.from({ length: this.totalPages() }, (_, i) => i + 1);
  });

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }

  ngOnInit() {
    this.facade.loadHome();
    this.facade.loadSuspensions();
    this.themeService.setTheme({
      navBg: 'rgba(34, 16, 16, 0.92)',
      primary: '#ec1313',
      scrollbarThumb: 'rgba(236, 19, 19, 0.5)',
      scrollbarThumbHover: 'rgba(236, 19, 19, 0.9)',
    });
  }

  getCardBadgeClass(type: string): string {
    if (type === 'RED_CARD')
      return 'bg-red-900/30 text-red-500 border-red-500/30';
    if (type === 'YELLOW_CARD')
      return 'bg-amber-500/20 text-amber-500 border-amber-500/30';
    return 'bg-slate-700/50 text-slate-300 border-slate-600';
  }

  getSanctionDuration(s: Suspension): string | number {
    if (s.matchesCount > 0) return s.matchesCount;
    return 'INDEFINITE';
  }

  getSanctionUnits(s: Suspension): string {
    if (s.matchesCount > 0) return s.matchesCount === 1 ? 'Match' : 'Matches';
    return 'Suspension';
  }

  getInitials(firstName?: string, lastName?: string): string {
    const f = firstName?.[0] || '';
    const l = lastName?.[0] || '';
    return (f + l).toUpperCase() || '?';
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
