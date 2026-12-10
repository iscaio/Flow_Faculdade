import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { ShellComponent } from './shared/layout/shell.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPageComponent),
  },
  {
    path: 'cadastro',
    loadComponent: () => import('./features/auth/register.page').then((m) => m.RegisterPageComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPageComponent),
      },
      {
        path: 'clientes',
        loadComponent: () => import('./features/clients/clients.page').then((m) => m.ClientsPageComponent),
      },
      {
        path: 'contratos',
        loadComponent: () => import('./features/contracts/contracts.page').then((m) => m.ContractsPageComponent),
      },
      {
        path: 'contratos/:id',
        loadComponent: () =>
          import('./features/contracts/contract-detail.page').then((m) => m.ContractDetailPageComponent),
      },
      {
        path: 'contratos/:id/minuta',
        loadComponent: () =>
          import('./features/contracts/contract-draft.page').then((m) => m.ContractDraftPageComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
