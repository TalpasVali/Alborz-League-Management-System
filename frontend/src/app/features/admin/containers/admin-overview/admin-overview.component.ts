import { Component, OnInit, inject } from '@angular/core';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { DatePipe } from '@angular/common';
import { AdminFacade } from '../../facades/admin.facade';
import { SuspensionListComponent } from '../../../../shared/components/suspension-list/suspension-list.component';
import { ModalService } from '../../../../shared/services/modal.service';
import { DisciplinaryModalComponent } from '../../../../shared/components/modals/disciplinary-modal/disciplinary-modal.component';
import { ToastStore } from '../../../../core/store/toast.store';
import { DynamicFormModalComponent } from '../../../../shared/components/modals/dynamic-form-modal/dynamic-form-modal.component';

@Component({
    selector: 'app-admin-overview',
    standalone: true,
    imports: [DatePipe, SuspensionListComponent, AvatarComponent],
    templateUrl: './admin-overview.component.html'
})
export class AdminOverviewComponent implements OnInit {
    private adminFacade = inject(AdminFacade);
    private modalService = inject(ModalService);
    private toastStore = inject(ToastStore);
    vm = this.adminFacade.vm;

    ngOnInit(): void {
        this.adminFacade.loadDashboardData();
    }

    recalculateStandings(seriesId: number): void {
        this.adminFacade.recalculateStandings(seriesId).subscribe({
            next: () => this.toastStore.showToast('success', 'Success', 'Standings recalculated successfully'),
            error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
        });
    }

    startMatch(matchId: number): void {
        this.adminFacade.updateMatchStatus(matchId, 'LIVE').subscribe({
            next: () => {
                this.toastStore.showToast('success', 'Match Live', 'Match is now LIVE!');
                this.adminFacade.loadDashboardData();
            },
            error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
        });
    }

    completeMatch(matchId: number): void {
        this.adminFacade.updateMatchStatus(matchId, 'PLAYED').subscribe({
            next: () => {
                this.toastStore.showToast('success', 'Match Finished', 'Match completed!');
                this.adminFacade.loadDashboardData();
            },
            error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
        });
    }

    logGoal(matchId: number, teamId: number): void {
        this.modalService.open(DynamicFormModalComponent, {
            title: 'Log Goal',
            subtitle: 'Enter player details',
            size: 'sm',
            data: {
                fields: [
                    { key: 'playerId', label: 'Player ID', type: 'number', required: true }
                ],
                callback: (values: Record<string, any>) => {
                    const playerId = Number(values['playerId']);
                    if (!playerId) return;

                    this.adminFacade.createMatchEvent({
                        type: 'GOAL',
                        matchId,
                        playerId,
                        minute: 0
                    }).subscribe({
                        next: () => {
                            this.toastStore.showToast('success', 'Event Logged', 'Goal logged!');
                            this.adminFacade.loadDashboardData();
                        },
                        error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
                    });
                }
            }
        });
    }

    generateMatches(): void {
        const defaultDate = new Date().toISOString().split('T')[0];
        this.modalService.open(DynamicFormModalComponent, {
            title: 'Schedule Generator',
            size: 'md',
            data: {
                fields: [
                    { key: 'seriesId', label: 'Series ID', type: 'number', required: true },
                    { key: 'startDate', label: 'Start Date', type: 'date', value: defaultDate, required: true }
                ],
                callback: (values: Record<string, any>) => {
                    const seriesId = Number(values['seriesId']);
                    const date = values['startDate'];
                    if (!seriesId || !date) return;

                    this.adminFacade.generateMatches(seriesId, date).subscribe({
                        next: () => {
                            this.toastStore.showToast('success', 'Success', 'Matches Generated!');
                            this.adminFacade.loadDashboardData();
                        },
                        error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
                    });
                }
            }
        });
    }

    refreshDashboard(): void {
        this.adminFacade.loadDashboardData();
    }

    updateSeriesConfig(series: any): void {
        const template = series.stageTemplate || {
            mode: 'SINGLE_FIELD',
            startHour: 17,
            slotDurationMinutes: 60,
            fieldsAllowed: '1,2'
        };

        this.modalService.open(DynamicFormModalComponent, {
            title: `Configure ${series.name}`,
            size: 'md',
            data: {
                fields: [
                    { key: 'level', label: 'Series Level (1 = Top)', type: 'number', value: series.level, required: true },
                    { key: 'promotion', label: 'Promotion Count', type: 'number', value: series.promotionCount, required: true },
                    { key: 'relegation', label: 'Relegation Count', type: 'number', value: series.relegationCount, required: true },
                    { key: 'playoff', label: 'Playoff Count', type: 'number', value: series.playoffCount, required: true },
                    { key: 'startHour', label: 'Template: Start Hour (9-22)', type: 'number', value: template.startHour, required: true },
                    { key: 'slotDuration', label: 'Template: Slot Duration (min)', type: 'number', value: template.slotDurationMinutes, required: true },
                    { key: 'fieldsAllowed', label: 'Template: Fields Allowed (ex: 1,2)', type: 'text', value: template.fieldsAllowed, required: true },
                    { key: 'mode', label: 'Template: Mode (SINGLE_FIELD / PARALLEL_FIELDS)', type: 'text', value: template.mode, required: true }
                ],
                callback: (v: Record<string, any>) => {
                    this.adminFacade.updateSeriesConfiguration(series.id, {
                        level: Number(v['level']),
                        promotionCount: Number(v['promotion']),
                        relegationCount: Number(v['relegation']),
                        playoffCount: Number(v['playoff']),
                        stageTemplate: {
                            mode: v['mode'],
                            startHour: Number(v['startHour']),
                            slotDurationMinutes: Number(v['slotDuration']),
                            fieldsAllowed: v['fieldsAllowed']
                        } as any
                    }).subscribe({
                        next: () => {
                            this.toastStore.showToast('success', 'Configuration Updated', 'Series and Template updated!');
                            this.adminFacade.loadDashboardData();
                        },
                        error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
                    });
                }
            }
        });
    }

    issueSanction(player: any): void {
        this.modalService.open(DisciplinaryModalComponent, {
            title: 'Official Sanction',
            subtitle: 'Competition Integrity Panel',
            size: 'md',
            data: {
                player,
                callback: (data: any) => {
                    // We can call a disciplinary service method here via facade
                    this.toastStore.showToast('success', 'Sanction Issued', `Sanctioning ${player.firstName} for ${data.suspensionDuration} matches.`);
                }
            }
        });
    }

    transitionSeason(seasonId: number): void {
        this.modalService.open(DynamicFormModalComponent, {
            title: 'Transition Season',
            size: 'md',
            data: {
                message: 'Are you sure you want to transition to a new season? This will permanently archive the current season.',
                confirmText: 'Transition',
                fields: [
                    { key: 'nextName', label: 'Next Season Name (e.g. 2026-2027)', type: 'text', required: true }
                ],
                callback: (v: Record<string, any>) => {
                    const nextName = v['nextName'];
                    if (!nextName) return;

                    this.adminFacade.executeTransition(seasonId, { nextSeasonName: nextName }).subscribe({
                        next: (res: any) => {
                            this.toastStore.showToast('success', 'Season Transitioned', 'Season transitioned successfully! New Season ID: ' + res.nextSeasonId);
                            this.adminFacade.loadDashboardData();
                        },
                        error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
                    });
                }
            }
        });
    }

    previewTransition(seasonId: number): void {
        this.adminFacade.getTransitionPreview(seasonId).subscribe({
            next: (previews: any[]) => {
                let msg = 'Transition Preview:\n\n';
                previews.forEach((p: any) => {
                    msg += `Series: ${p.seriesName} (Level ${p.level})\n`;
                    msg += ` - Promoted: ${p.promoted.map((t: any) => t.name).join(', ') || 'None'}\n`;
                    msg += ` - Relegated: ${p.relegated.map((t: any) => t.name).join(', ') || 'None'}\n`;
                    msg += ` - Playoffs: ${p.playoffs.map((t: any) => t.name).join(', ') || 'None'}\n\n`;
                });
                this.toastStore.showToast('info', 'Preview', 'Transition preview loaded (check console for details)', 6000);
                console.log(msg);
            },
            error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
        });
    }

    updateSeasonConfig(leagueId: number, seasonId: number, currentThresholds: number[], currentMaxSquad: number): void {
        this.modalService.open(DynamicFormModalComponent, {
            title: 'Season Configuration',
            size: 'md',
            data: {
                fields: [
                    { key: 'thresholds', label: 'Yellow Card Thresholds (separate cu virgulă, ex: 4,7,9,10)', type: 'text', value: (currentThresholds || [4,7,9,10,11,12,13,14,15]).join(','), required: true },
                    { key: 'maxSquad', label: 'Max Squad Size', type: 'number', value: currentMaxSquad, required: true }
                ],
                callback: (v: Record<string, any>) => {
                    const thresholds = String(v['thresholds'])
                        .split(',')
                        .map((s: string) => parseInt(s.trim(), 10))
                        .filter((n: number) => !isNaN(n));
                    this.adminFacade.updateSeason(leagueId, seasonId, {
                        yellowCardThresholds: thresholds,
                        maxSquadSize: Number(v['maxSquad'])
                    }).subscribe({
                        next: () => this.toastStore.showToast('success', 'Success', 'Season configuration updated!'),
                        error: (err: Error) => this.toastStore.showToast('error', 'Error', err.message)
                    });
                }
            }
        });
    }
}
