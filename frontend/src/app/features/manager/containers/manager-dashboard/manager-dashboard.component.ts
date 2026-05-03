import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [RouterModule],
  template: `
<div class="flex min-h-screen bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 antialiased overflow-x-hidden">
  <!-- Sidebar Navigation -->
  <aside class="w-72 bg-surface dark:bg-surface border-r border-primary/10 flex flex-col fixed h-full z-50">
    <div class="p-8">
      <div class="flex items-center gap-3 mb-10">
        <div class="size-10 rounded-lg bg-primary flex items-center justify-center neon-glow">
          <span class="material-symbols-outlined text-background-dark font-bold">sports_soccer</span>
        </div>
        <div>
          <h1 class="text-xl font-bold tracking-tight text-slate-100">Alborz League</h1>
          <p class="text-primary text-xs font-semibold tracking-widest uppercase opacity-80">Premium Manager</p>
        </div>
      </div>
      <nav class="space-y-2">
        <a routerLink="/manager/overview" routerLinkActive="bg-primary/10 text-primary" [routerLinkActiveOptions]="{exact: true}"
           class="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-primary transition-colors rounded-xl font-medium">
          <span class="material-symbols-outlined">dashboard</span>
          <span>Overview</span>
        </a>
        <a routerLink="/manager/squad" routerLinkActive="bg-primary/10 text-primary"
           class="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-primary transition-colors rounded-xl font-medium">
          <span class="material-symbols-outlined">group</span>
          <span>Squad</span>
        </a>
        <a routerLink="/manager/tactics" routerLinkActive="bg-primary/10 text-primary"
           class="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-primary transition-colors rounded-xl font-medium">
          <span class="material-symbols-outlined">strategy</span>
          <span>Tactics</span>
        </a>
        <a routerLink="/manager/fixtures" routerLinkActive="bg-primary/10 text-primary"
           class="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-primary transition-colors rounded-xl font-medium">
          <span class="material-symbols-outlined">calendar_today</span>
          <span>Fixtures</span>
        </a>
        <a routerLink="/manager/stats" routerLinkActive="bg-primary/10 text-primary"
           class="flex items-center gap-4 px-4 py-3 text-slate-400 hover:text-primary transition-colors rounded-xl font-medium">
          <span class="material-symbols-outlined">analytics</span>
          <span>Statistics</span>
        </a>
      </nav>
    </div>
    <div class="mt-auto p-8">
      <div class="bg-surface-accent rounded-xl p-4 border border-primary/5">
        <div class="flex items-center gap-3 mb-3">
          <div class="size-8 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center">
            <span class="material-symbols-outlined">person</span>
          </div>
          <div>
            <p class="text-sm font-semibold text-slate-100">Manager</p>
            <p class="text-[10px] text-slate-400 uppercase tracking-tighter">Head Coach</p>
          </div>
        </div>
        <button class="w-full text-xs text-slate-400 border border-slate-600 rounded-lg py-2 hover:bg-slate-700 transition-all">Sign Out</button>
      </div>
    </div>
  </aside>

  <!-- Main Content Area -->
  <main class="flex-1 ml-72 p-10">
    <router-outlet></router-outlet>
  </main>
</div>
  `,
  styles: []
})
export class ManagerDashboardComponent { }
