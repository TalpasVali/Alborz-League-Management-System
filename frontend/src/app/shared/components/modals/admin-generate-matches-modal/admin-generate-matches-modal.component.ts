import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalService } from '../../../services/modal.service';
import { FormsModule } from '@angular/forms';
import { LeagueStore } from '../../../../core/store/league.store';

@Component({
  selector: 'app-admin-generate-matches-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-generate-matches-modal.component.html',
})
export class AdminGenerateMatchesModalComponent {
  private modalService = inject(ModalService);
  private leagueStore = inject(LeagueStore);

  allSeries = computed(() => {
    const leagues = this.leagueStore.data.leagues();
    const result: { id: number, displayName: string, raw: any }[] = [];
    
    leagues.forEach(league => {
      league.seasons?.forEach(season => {
        season.series?.forEach(series => {
          result.push({
            id: series.id,
            displayName: `${league.name} - ${series.name}`,
            raw: series
          });
        });
      });
    });
    
    return result.sort((a, b) => a.displayName.localeCompare(b.displayName));
  });

  data = {
    seriesId: null as number | null,
    startDate: '',
    blackoutDates: [] as string[],
    mode: 'SINGLE_FIELD' as string,
    startHour: 17 as number,
    alternateStartHour: 17 as number,
  };

  newBlackoutDate = '';

  onSeriesChange() {
    const selected = this.allSeries().find(s => s.id === this.data.seriesId);
    if (selected?.raw?.stageTemplate) {
      this.data.mode = selected.raw.stageTemplate.mode;
      this.data.startHour = selected.raw.stageTemplate.startHour;
      this.data.alternateStartHour = selected.raw.stageTemplate.alternateStartHour || selected.raw.stageTemplate.startHour;
    } else {
      // Defaults if no template exists
      this.data.mode = 'SINGLE_FIELD';
      this.data.startHour = 17;
      this.data.alternateStartHour = 17;
    }
  }

  addBlackoutDate() {
    const date = this.newBlackoutDate.trim();
    if (date && !this.data.blackoutDates.includes(date)) {
      this.data.blackoutDates = [...this.data.blackoutDates, date].sort();
      this.newBlackoutDate = '';
    }
  }

  removeBlackoutDate(date: string) {
    this.data.blackoutDates = this.data.blackoutDates.filter(d => d !== date);
  }

  onConfirm() {
    if (!this.data.seriesId || !this.data.startDate) {
      return;
    }

    const payload = {
      ...this.data,
      seriesId: Number(this.data.seriesId)
    };

    this.modalService.close();
    if (this.modalService.config().data?.callback) {
      this.modalService.config().data.callback(payload);
    }
  }

  onCancel() {
    this.modalService.close();
  }
}
