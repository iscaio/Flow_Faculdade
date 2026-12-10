import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { DashboardSummary } from '../../core/models/api.models';
import { StatusBadgeComponent } from '../../shared/ui/status-badge.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadgeComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="font-display font-bold text-2xl text-on-surface">Painel</h1>
        <p class="text-sm text-muted">Visão geral da carteira de contratos</p>
      </div>
      <a
        routerLink="/contratos"
        [queryParams]="{ novo: 'true' }"
        class="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-md hover:bg-blue-900 transition"
      >
        + Novo contrato
      </a>
    </div>

    @if (summary(); as data) {
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="bg-white p-4 rounded-xl border border-outline border-l-4 border-l-muted shadow-sm">
          <p class="text-xs font-semibold uppercase text-muted">Rascunho</p>
          <p class="font-display font-bold text-2xl mt-1 tabular-nums">{{ data.draftCount }}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-outline border-l-4 border-l-primary shadow-sm">
          <p class="text-xs font-semibold uppercase text-muted">Enviados</p>
          <p class="font-display font-bold text-2xl mt-1 tabular-nums">{{ data.sentCount }}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-outline border-l-4 border-l-secondary shadow-sm">
          <p class="text-xs font-semibold uppercase text-muted">Assinados</p>
          <p class="font-display font-bold text-2xl mt-1 tabular-nums">{{ data.signedCount }}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-outline border-l-4 border-l-primary shadow-sm">
          <p class="text-xs font-semibold uppercase text-muted">Valor Assinado</p>
          <p class="font-display font-bold text-xl lg:text-2xl mt-1 tabular-nums text-secondary">
            {{ +data.signedTotalAmount | currency: 'BRL' }}
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white p-5 rounded-xl border border-outline shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display font-bold text-lg">Vencem em 30 dias</h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-tertiary">
              {{ data.expiringIn30Days.length }}
            </span>
          </div>

          @if (data.expiringIn30Days.length === 0) {
            <p class="text-sm text-muted py-6 text-center">Nenhum contrato vence nos próximos 30 dias.</p>
          } @else {
            <div class="divide-y divide-outline">
              @for (item of data.expiringIn30Days; track item.id) {
                <a [routerLink]="['/contratos', item.id]" class="py-3 flex items-center justify-between hover:bg-surface px-2 rounded transition">
                  <div>
                    <p class="font-semibold text-sm text-on-surface">{{ item.clientName }}</p>
                    <p class="text-xs text-muted tabular-nums">{{ item.code }} • {{ item.endDate | date: 'dd/MM/yyyy' }}</p>
                  </div>
                  <span
                    class="px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums"
                    [class.bg-red-100]="item.daysLeft <= 7"
                    [class.text-error]="item.daysLeft <= 7"
                    [class.bg-amber-100]="item.daysLeft > 7"
                    [class.text-tertiary]="item.daysLeft > 7"
                  >
                    {{ item.daysLeft }} dias
                  </span>
                </a>
              }
            </div>
          }
        </div>

        <div class="bg-white p-5 rounded-xl border border-outline shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display font-bold text-lg">Contratos recentes</h2>
            <a routerLink="/contratos" class="text-xs font-semibold text-primary hover:underline">Ver todos →</a>
          </div>

          @if (data.recentContracts.length === 0) {
            <p class="text-sm text-muted py-6 text-center">Nenhum contrato emitido ainda.</p>
          } @else {
            <div class="divide-y divide-outline">
              @for (c of data.recentContracts; track c.id) {
                <a [routerLink]="['/contratos', c.id]" class="py-3 flex items-center justify-between hover:bg-surface px-2 rounded transition">
                  <div>
                    <p class="font-semibold text-sm text-on-surface">{{ c.title }}</p>
                    <p class="text-xs text-muted">{{ c.clientName }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-sm font-semibold tabular-nums">{{ +c.amount | currency: 'BRL' }}</p>
                    <app-status-badge [status]="c.status" />
                  </div>
                </a>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class DashboardPageComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly summary = signal<DashboardSummary | null>(null);

  ngOnInit() {
    this.http.get<DashboardSummary>(`${environment.apiUrl}/dashboard/summary`).subscribe((res) => {
      this.summary.set(res);
    });
  }
}
