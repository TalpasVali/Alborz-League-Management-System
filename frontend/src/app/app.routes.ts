import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './features/admin/containers/admin-dashboard/admin-dashboard.component';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public Fan Portal (no auth required)
  {
    path: 'fan',
    loadComponent: () =>
      import('./features/fan/fan-layout/fan-layout.component').then(
        (m) => m.FanLayoutComponent,
      ),
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./features/fan/containers/fan-home/fan-home.component').then(
            (m) => m.FanHomeComponent,
          ),
      },
      {
        path: 'standings',
        loadComponent: () =>
          import('./features/fan/containers/fan-standings/fan-standings.component').then(
            (m) => m.FanStandingsComponent,
          ),
      },
      {
        path: 'matches',
        loadComponent: () =>
          import('./features/fan/containers/fan-matches/fan-matches.component').then(
            (m) => m.FanMatchesComponent,
          ),
      },
      {
        path: 'disciplinary',
        loadComponent: () =>
          import('./features/fan/containers/fan-disciplinary/fan-disciplinary.component').then(
            (m) => m.FanDisciplinaryComponent,
          ),
      },
      {
        path: 'teams/:id',
        loadComponent: () =>
          import('./features/fan/containers/fan-team-profile/fan-team-profile.component').then(
            (m) => m.FanTeamProfileComponent,
          ),
      },
      {
        path: 'teams/:teamId/players/:playerId',
        loadComponent: () =>
          import('./features/fan/containers/fan-player-profile/fan-player-profile.component').then(
            (m) => m.FanPlayerProfileComponent,
          ),
      },
      {
        path: 'news/:id',
        loadComponent: () =>
          import('./features/fan/containers/fan-news-detail/fan-news-detail.component').then(
            (m) => m.FanNewsDetailComponent,
          ),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },

  // Auth routes (accessible only when NOT authenticated)
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth/auth-layout/auth-layout.component').then(
        (m) => m.AuthLayoutComponent,
      ),
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/containers/login/login.component').then(
            (m) => m.LoginComponent,
          ),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/containers/register/register.component').then(
            (m) => m.RegisterComponent,
          ),
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },

  // Admin routes (protected)
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/containers/admin-overview/admin-overview.component').then(
            (m) => m.AdminOverviewComponent,
          ),
      },
      {
        path: 'teams',
        loadComponent: () =>
          import('./features/admin/containers/admin-teams/admin-teams.component').then(
            (m) => m.AdminTeamsComponent,
          ),
      },
      {
        path: 'teams/:id',
        loadComponent: () =>
          import('./features/admin/containers/admin-team-details/admin-team-details.component').then(
            (m) => m.AdminTeamDetailsComponent,
          ),
      },
      {
        path: 'sanctions',
        loadComponent: () =>
          import('./features/admin/containers/admin-sanctions/admin-sanctions.component').then(
            (m) => m.AdminSanctionsComponent,
          ),
      },
      {
        path: 'matches',
        loadComponent: () =>
          import('./features/admin/containers/admin-matches/admin-matches.component').then(
            (m) => m.AdminMatchesComponent,
          ),
      },
      {
        path: 'standings',
        loadComponent: () =>
          import('./features/admin/containers/admin-standings/admin-standings.component').then(
            (m) => m.AdminStandingsComponent,
          ),
      },
      {
        path: 'transfers',
        loadComponent: () =>
          import('./features/admin/containers/admin-transfers/admin-transfers.component').then(
            (m) => m.AdminTransfersComponent,
          ),
      },
      {
        path: 'news',
        loadComponent: () =>
          import('./features/admin/containers/admin-news/admin-news.component').then(
            (m) => m.AdminNewsComponent,
          ),
      },
      {
        path: 'sponsors',
        loadComponent: () =>
          import('./features/admin/containers/admin-sponsors/admin-sponsors.component').then(
            (m) => m.AdminSponsorsComponent,
          ),
      },
      {
        path: 'competition',
        loadComponent: () =>
          import('./features/admin/containers/admin-competition/admin-competition.component').then(
            (m) => m.AdminCompetitionComponent,
          ),
      },
      {
        path: 'fields',
        loadComponent: () =>
          import('./features/admin/containers/admin-fields/admin-fields.component').then(
            (m) => m.AdminFieldsComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/containers/admin-users/admin-users.component').then(
            (m) => m.AdminUsersComponent,
          ),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // Manager routes (protected)
  {
    path: 'manager',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/manager/containers/manager-dashboard/manager-dashboard.component').then(
        (m) => m.ManagerDashboardComponent,
      ),
    children: [
      {
        path: 'overview',
        loadComponent: () =>
          import('./features/manager/containers/manager-overview/manager-overview.component').then(
            (m) => m.ManagerOverviewComponent,
          ),
      },
      {
        path: 'squad',
        loadComponent: () =>
          import('./features/manager/containers/manager-squad/manager-squad.component').then(
            (m) => m.ManagerSquadComponent,
          ),
      },
      {
        path: 'fixtures',
        loadComponent: () =>
          import('./features/manager/containers/manager-fixtures/manager-fixtures.component').then(
            (m) => m.ManagerFixturesComponent,
          ),
      },
      {
        path: 'transfers',
        loadComponent: () =>
          import('./features/manager/containers/manager-transfers/manager-transfers.component').then(
            (m) => m.ManagerTransfersComponent,
          ),
      },
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
    ],
  },

  // Default redirect
  { path: '', redirectTo: 'fan', pathMatch: 'full' },
  { path: '**', redirectTo: 'fan' },
];
