import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastContainerComponent } from '../ui/toast-container.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  template: `
    <div class="min-h-screen flex flex-col md:flex-row bg-surface">
      <aside class="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-primary text-white no-print">
        <div class="px-6 py-6 border-b border-blue-800">
          <span class="font-display font-bold text-xl tracking-tight">ContractFlow</span>
          <p class="text-xs text-blue-200 mt-0.5">Gestão de Contratos</p>
        </div>

        <nav class="flex-1 px-3 py-4 space-y-1">
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-blue-800 text-white"
            class="flex items-center px-3 py-2.5 text-sm font-medium rounded-md text-blue-100 hover:bg-blue-800/70 transition"
          >
            Dashboard
          </a>
          <a
            routerLink="/contratos"
            routerLinkActive="bg-blue-800 text-white"
            class="flex items-center px-3 py-2.5 text-sm font-medium rounded-md text-blue-100 hover:bg-blue-800/70 transition"
          >
            Contratos
          </a>
          <a
            routerLink="/clientes"
            routerLinkActive="bg-blue-800 text-white"
            class="flex items-center px-3 py-2.5 text-sm font-medium rounded-md text-blue-100 hover:bg-blue-800/70 transition"
          >
            Clientes
          </a>
        </nav>

        <div class="p-4 border-t border-blue-800 flex items-center justify-between">
          <div class="truncate">
            <p class="text-sm font-medium truncate">{{ authService.currentUser()?.name }}</p>
            <button (click)="authService.logout()" class="text-xs text-blue-200 hover:text-white underline">
              Sair
            </button>
          </div>
        </div>
      </aside>

      <main class="flex-1 md:pl-60 pb-20 md:pb-8">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <router-outlet />
        </div>
      </main>

      <nav class="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-outline grid grid-cols-4 h-16 z-40 no-print">
        <a routerLink="/dashboard" routerLinkActive="text-primary font-semibold" class="flex flex-col items-center justify-center text-xs text-muted">
          Painel
        </a>
        <a routerLink="/contratos" routerLinkActive="text-primary font-semibold" class="flex flex-col items-center justify-center text-xs text-muted">
          Contratos
        </a>
        <a routerLink="/clientes" routerLinkActive="text-primary font-semibold" class="flex flex-col items-center justify-center text-xs text-muted">
          Clientes
        </a>
        <button (click)="authService.logout()" class="flex flex-col items-center justify-center text-xs text-error">
          Sair
        </button>
      </nav>

      <app-toast-container />
    </div>
  `,
})
export class ShellComponent {
  readonly authService = inject(AuthService);
}
