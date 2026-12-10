import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Contract, ContractStatus } from '../../core/models/api.models';
import { StatusBadgeComponent } from '../../shared/ui/status-badge.component';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-contract-detail-page',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, FormsModule, StatusBadgeComponent],
  template: `
    @if (contract(); as c) {
      <div class="mb-4">
        <a routerLink="/contratos" class="text-xs font-semibold text-primary hover:underline">← Voltar para Contratos</a>
      </div>

      <div class="bg-white rounded-xl border border-outline shadow-sm p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline">
          <div>
            <div class="flex items-center gap-3">
              <span class="font-display font-bold text-lg text-primary tabular-nums">{{ c.code }}</span>
              <app-status-badge [status]="c.status" />
            </div>
            <h1 class="font-display font-bold text-2xl text-on-surface mt-1">{{ c.title }}</h1>
          </div>

          <div class="flex flex-wrap gap-2">
            <a
              [routerLink]="['/contratos', c.id, 'minuta']"
              class="px-4 py-2 border border-outline rounded-md text-sm font-semibold hover:bg-surface"
            >
              Gerar minuta A4
            </a>

            @if (c.status === 'RASCUNHO') {
              <button
                (click)="transitionTo('ENVIADO')"
                class="px-4 py-2 bg-primary text-white rounded-md text-sm font-semibold hover:bg-blue-900"
              >
                Marcar como ENVIADO
              </button>
              <button
                (click)="deleteDraft()"
                class="px-4 py-2 border border-error text-error rounded-md text-sm font-semibold hover:bg-red-50"
              >
                Excluir
              </button>
            }

            @if (c.status === 'ENVIADO') {
              <button
                (click)="transitionTo('ASSINADO')"
                class="px-4 py-2 bg-secondary text-white rounded-md text-sm font-semibold hover:bg-green-800"
              >
                Marcar como ASSINADO
              </button>
            }

            @if (c.status !== 'CANCELADO') {
              <button
                (click)="showCancelModal.set(true)"
                class="px-4 py-2 border border-error text-error rounded-md text-sm font-semibold hover:bg-red-50"
              >
                Cancelar contrato
              </button>
            }
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-outline text-sm">
          <div>
            <p class="text-xs font-semibold uppercase text-muted">Cliente</p>
            <p class="font-semibold mt-1">{{ c.clientName }}</p>
            <p class="text-muted text-xs tabular-nums">{{ c.clientDocument }}</p>
          </div>
          <div>
            <p class="text-xs font-semibold uppercase text-muted">Valor Total</p>
            <p class="font-display font-bold text-xl text-on-surface mt-1 tabular-nums">{{ +c.amount | currency: 'BRL' }}</p>
          </div>
          <div>
            <p class="text-xs font-semibold uppercase text-muted">Vigência</p>
            <p class="font-semibold mt-1 tabular-nums">
              {{ c.startDate | date: 'dd/MM/yyyy' }} até {{ c.endDate | date: 'dd/MM/yyyy' }}
            </p>
          </div>
        </div>

        <div class="py-6 space-y-4 text-sm">
          <div>
            <p class="text-xs font-semibold uppercase text-muted">Objeto / Descrição dos Serviços</p>
            <p class="mt-1 whitespace-pre-line text-on-surface leading-relaxed">{{ c.serviceDescription }}</p>
          </div>

          @if (c.paymentTerms) {
            <div>
              <p class="text-xs font-semibold uppercase text-muted">Condições de Pagamento</p>
              <p class="mt-1 text-on-surface">{{ c.paymentTerms }}</p>
            </div>
          }

          @if (c.signedAt) {
            <div class="p-3 rounded-md bg-green-50 text-secondary text-xs font-medium">
              Contrato assinado em {{ c.signedAt | date: 'dd/MM/yyyy HH:mm' }}.
            </div>
          }

          @if (c.cancelledAt) {
            <div class="p-3 rounded-md bg-red-50 text-error text-xs">
              <p class="font-semibold">Cancelado em {{ c.cancelledAt | date: 'dd/MM/yyyy HH:mm' }}</p>
              <p class="mt-1">Motivo: {{ c.cancellationReason }}</p>
            </div>
          }
        </div>
      </div>

      @if (showCancelModal()) {
        <div class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div class="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-outline">
            <h3 class="font-display font-bold text-lg text-error">Cancelar contrato {{ c.code }}</h3>
            <p class="text-sm text-muted mt-1">
              Esta ação é irreversível. Informe o motivo do cancelamento (mínimo 10 caracteres).
            </p>

            <textarea
              rows="3"
              [(ngModel)]="cancelReason"
              placeholder="Descreva o motivo..."
              class="w-full mt-4 px-3 py-2 rounded-md border border-outline text-sm"
            ></textarea>

            <div class="flex justify-end gap-3 mt-4">
              <button (click)="showCancelModal.set(false)" class="px-4 py-2 border border-outline rounded-md text-sm font-semibold">
                Voltar
              </button>
              <button
                (click)="confirmCancel()"
                [disabled]="cancelReason.trim().length < 10"
                class="px-4 py-2 bg-error text-white rounded-md text-sm font-semibold disabled:opacity-50"
              >
                Confirmar cancelamento
              </button>
            </div>
          </div>
        </div>
      }
    }
  `,
})
export class ContractDetailPageComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly contract = signal<Contract | null>(null);
  readonly showCancelModal = signal(false);
  cancelReason = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadContract(id);
  }

  loadContract(id: string) {
    this.http.get<Contract>(`${environment.apiUrl}/contracts/${id}`).subscribe((res) => this.contract.set(res));
  }

  transitionTo(status: ContractStatus) {
    const c = this.contract();
    if (!c) return;
    if (!confirm(`Confirmar mudança de status para ${status}?`)) return;

    this.http.patch<Contract>(`${environment.apiUrl}/contracts/${c.id}/status`, { status }).subscribe({
      next: (updated) => {
        this.contract.set(updated);
        this.toast.show(`Status atualizado para ${status}.`);
      },
      error: (err) => this.toast.show(err?.error?.message || 'Transição inválida.', 'error'),
    });
  }

  confirmCancel() {
    const c = this.contract();
    if (!c || this.cancelReason.trim().length < 10) return;

    this.http
      .patch<Contract>(`${environment.apiUrl}/contracts/${c.id}/status`, {
        status: 'CANCELADO',
        reason: this.cancelReason.trim(),
      })
      .subscribe({
        next: (updated) => {
          this.contract.set(updated);
          this.showCancelModal.set(false);
          this.toast.show('Contrato cancelado.');
        },
        error: (err) => this.toast.show(err?.error?.message || 'Erro ao cancelar.', 'error'),
      });
  }

  deleteDraft() {
    const c = this.contract();
    if (!c || !confirm('Excluir permanentemente este rascunho?')) return;

    this.http.delete(`${environment.apiUrl}/contracts/${c.id}`).subscribe(() => {
      this.toast.show('Rascunho excluído.');
      this.router.navigate(['/contratos']);
    });
  }
}
