import {
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalService } from '../../../../shared/services/modal.service';
import {
  Match,
  Player,
  MatchEvent,
  EventType,
  Appearance,
} from '../../../../core/models/league-entities.model';
import { PlayerService } from '../../../../core/services/player.service';
import { MatchEventService } from '../../../../core/services/match-event.service';
import { AppearanceService } from '../../../../core/services/appearance.service';
import { ToastStore } from '../../../../core/store/toast.store';
import { forkJoin } from 'rxjs';

type Tab = 'lineup' | 'events' | 'timeline';

@Component({
  selector: 'app-match-report-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './match-report-modal.component.html',
})
export class MatchReportModalComponent implements OnInit {
  private modalService = inject(ModalService);
  private playerService = inject(PlayerService);
  private eventService = inject(MatchEventService);
  private appearanceService = inject(AppearanceService);
  private toastStore = inject(ToastStore);

  private modalData = this.modalService.config().data as any;
  match: Match = this.modalData?.match;
  callback: (result: any) => void = this.modalData?.callback;

  activeTab = signal<Tab>('lineup');
  homePlayers = signal<Player[]>([]);
  awayPlayers = signal<Player[]>([]);
  events = signal<MatchEvent[]>([]);
  selectedPlayerIds = signal<Set<number>>(new Set());
  loading = signal(true);

  selectedPlayerId = signal<number | null>(null);
  selectedType = signal<EventType>(EventType.GOAL);
  selectedMinute = signal<number>(0);

  homeScore = computed(() =>
    this.events().reduce((sum, e) => {
      if (
        e.type === EventType.GOAL &&
        e.player?.teamId === this.match.homeTeamId
      )
        return sum + 1;
      if (
        e.type === EventType.OWN_GOAL &&
        e.player?.teamId === this.match.awayTeamId
      )
        return sum + 1;
      return sum;
    }, 0),
  );

  awayScore = computed(() =>
    this.events().reduce((sum, e) => {
      if (
        e.type === EventType.GOAL &&
        e.player?.teamId === this.match.awayTeamId
      )
        return sum + 1;
      if (
        e.type === EventType.OWN_GOAL &&
        e.player?.teamId === this.match.homeTeamId
      )
        return sum + 1;
      return sum;
    }, 0),
  );

  ngOnInit(): void {
    if (!this.match) {
      this.toastStore.showToast('error', 'Error', 'No match data provided');
      return;
    }
    this.loadData();
  }

  private loadData(): void {
    this.loading.set(true);
    forkJoin({
      home: this.playerService.getPlayersByTeam(this.match.homeTeamId),
      away: this.playerService.getPlayersByTeam(this.match.awayTeamId),
      events: this.eventService.getEventsByMatch(this.match.id),
      appearances: this.appearanceService.getAppearancesByMatch(this.match.id),
    }).subscribe({
      next: (res) => {
        this.homePlayers.set(res.home);
        this.awayPlayers.set(res.away);
        this.events.set(res.events);
        const ids = new Set<number>(
          res.appearances.map((a: Appearance) => a.playerId),
        );
        // auto-check players who already have events
        res.events.forEach((e) => ids.add(e.playerId));
        this.selectedPlayerIds.set(ids);
        this.loading.set(false);
      },
      error: () => {
        this.toastStore.showToast(
          'error',
          'Error',
          'Failed to load match data',
        );
        this.loading.set(false);
      },
    });
  }

  setTab(tab: Tab): void {
    this.activeTab.set(tab);
  }

  togglePlayer(playerId: number): void {
    const ids = new Set(this.selectedPlayerIds());
    if (ids.has(playerId)) {
      ids.delete(playerId);
    } else {
      ids.add(playerId);
    }
    this.selectedPlayerIds.set(ids);
  }

  isSelected(playerId: number): boolean {
    return this.selectedPlayerIds().has(playerId);
  }

  addEvent(): void {
    const playerId = this.selectedPlayerId();
    if (!playerId) return;

    this.eventService
      .createEvent({
        matchId: this.match.id,
        playerId,
        type: this.selectedType(),
        minute: this.selectedMinute(),
      })
      .subscribe({
        next: (event) => {
          this.events.update((prev) => [...prev, event]);
          // auto-add player to lineup
          const ids = new Set(this.selectedPlayerIds());
          ids.add(playerId);
          this.selectedPlayerIds.set(ids);
          this.toastStore.showToast(
            'success',
            'Event Added',
            'Match event recorded',
          );
          this.selectedPlayerId.set(null);
          this.selectedMinute.set(0);
        },
        error: (err) =>
          this.toastStore.showToast('error', 'Error', err.message),
      });
  }

  removeEvent(id: number): void {
    this.eventService.removeEvent(id).subscribe({
      next: () => {
        this.events.update((prev) => prev.filter((e) => e.id !== id));
        this.toastStore.showToast('success', 'Removed', 'Event deleted');
      },
    });
  }

  saveAndClose(): void {
    const playerIds = Array.from(this.selectedPlayerIds());
    this.appearanceService.saveAppearances(this.match.id, playerIds).subscribe({
      next: () => this.callback({ success: true }),
      error: () => this.callback({ success: true }),
    });
  }

  cancel(): void {
    this.callback({ success: false });
  }
}
