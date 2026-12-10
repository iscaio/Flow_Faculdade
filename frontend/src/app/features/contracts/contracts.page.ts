import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Client, Contract, ContractRequest, ContractStatus, PageResponse } from '../../core/models/api.models';
import { StatusBadgeComponent } from '../../shared/ui/status-badge.component';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-contracts-page',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, ReactiveFormsModule, StatusBadgeComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="font-display font-bold text-2xl text-on-surface">Contratos</h1>
        <p class="text-sm text-muted">Emita, acompanhe e gerencie o ciclo de vida dos contratos</p>
      </div>
      <button (click)="openNewModal()" class="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-md hover:bg-blue-900">
        + Novo contrato
      </button>
    </div>

    <div class="bg-white rounded-xl border border-outline shadow-sm overflow-hidden">
      <div class="p-4 border-b border-outline flex flex-col md:flex-row gap-3 justify-between">
        <div class="flex flex-wrap gap-1.5">
          @for (st of statusOptions; track st.label) {
            <button
              (click)="selectStatus(st.value)"
              class="px-3 py-1.5 rounded-full text-xs font-semibold transition"
              [class.bg-primary]="selectedStatus() === st.value"
              [class.text-white]="selectedStatus() === st.value"
              [class.bg-surface]="selectedStatus() !== st.value"
              [class.text-muted]="selectedStatus() !== st.value"
            >
              {{ st.label }}
            </button>
          }
        </div>

        <input
          type="text"
          [value]="search()"
          (input)="onSearch($event)"
          placeholder="Buscar por código, título ou cliente..."
          class="md:w-72 px-3 py-1.5 rounded-md border border-outline text-sm"
        />
      </div>

      @if (contracts().length === 0) {
        <div class="p-8 text-center text-sm text-muted">Nenhum contrato encontrado.</div>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-surface border-b border-outline text-xs font-semibold uppercase text-muted">
                <th class="py-3 px-4">Código</th>
                <th class="py-3 px-4">Título / Cliente</th>
                <th class="py-3 px-4">Vigência</th>
                <th class="py-3 px-4">Valor</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline text-sm">
              @for (c of contracts(); track c.id) {
                <tr class="hover:bg-surface/70">
                  <td class="py-3 px-4 font-semibold tabular-nums text-primary">
                    <a [routerLink]="['/contratos', c.id]" class="hover:underline">{{ c.code }}</a>
                  </td>
                  <td class="py-3 px-4">
                    <p class="font-medium text-on-surface">{{ c.title }}</p>
                    <p class="text-xs text-muted">{{ c.clientName }}</p>
                  </td>
                  <td class="py-3 px-4 text-xs text-muted tabular-nums">
                    {{ c.startDate | date: 'dd/MM/yyyy' }} a {{ c.endDate | date: 'dd/MM/yyyy' }}
                  </td>
                  <td class="py-3 px-4 font-semibold tabular-nums">{{ +c.amount | currency: 'BRL' }}</td>
                  <td class="py-3 px-4"><app-status-badge [status]="c.status" /></td>
                  <td class="py-3 px-4 text-right">
                    <a [routerLink]="['/contratos', c.id]" class="text-primary font-semibold text-xs hover:underline">
                      Detalhes →
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (showModal()) {
      <div class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
        <div class="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl border border-outline my-8">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display font-bold text-xl">Novo contrato</h2>
            <button (click)="showModal.set(false)" class="text-muted hover:text-on-surface">✕</button>
          </div>

          @if (serverError()) {
            <div class="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-error text-sm">
              {{ serverError() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="saveContract()" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Modelo *</label>
                <select formControlName="templateCode" class="w-full px-3 py-2 rounded-md border border-outline text-sm bg-white">
                  <option value="PRESTACAO_SERVICO">Prestação de Serviço</option>
                  <option value="CONSULTORIA_MENSAL">Consultoria Mensal</option>
                  <option value="DESENVOLVIMENTO_PROJETO">Desenvolvimento de Projeto</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Cliente (Ativo) *</label>
                <select formControlName="clientId" class="w-full px-3 py-2 rounded-md border border-outline text-sm bg-white">
                  <option [ngValue]="0" disabled>Selecione um cliente...</option>
                  @for (cl of activeClients(); track cl.id) {
                    <option [ngValue]="cl.id">{{ cl.name }} ({{ cl.document }})</option>
                  }
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase text-muted mb-1">Título do Contrato *</label>
              <input type="text" formControlName="title" placeholder="Ex.: Desenvolvimento de Site Institucional" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase text-muted mb-1">Objeto / Descrição dos Serviços *</label>
              <textarea rows="3" formControlName="serviceDescription" class="w-full px-3 py-2 rounded-md border border-outline text-sm"></textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Valor (R$) *</label>
                <input type="number" step="0.01" formControlName="amount" class="w-full px-3 py-2 rounded-md border border-outline text-sm tabular-nums" />
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Início *</label>
                <input type="date" formControlName="startDate" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Término *</label>
                <input type="date" formControlName="endDate" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
              </div>
            </div>

            @if (isDateRangeInvalid()) {
              <p class="text-xs text-error font-medium">A data de término deve ser igual ou posterior à data de início (RN03).</p>
            }

            <div>
              <label class="block text-xs font-semibold uppercase text-muted mb-1">Condições de Pagamento</label>
              <input type="text" formControlName="paymentTerms" placeholder="Ex.: 50% na assinatura e 50% na entrega" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
            </div>

            <div class="flex justify-end gap-3 pt-2">
              <button type="button" (click)="showModal.set(false)" class="px-4 py-2 border border-outline rounded-md text-sm font-semibold">
                Cancelar
              </button>
              <button
                type="submit"
                [disabled]="form.invalid || isDateRangeInvalid() || saving()"
                class="px-4 py-2 bg-primary text-white rounded-md text-sm font-semibold disabled:opacity-50"
              >
                {{ saving() ? 'Salvando...' : 'Salvar Rascunho' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class ContractsPageComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly contracts = signal<Contract[]>([]);
  readonly activeClients = signal<Client[]>([]);
  readonly selectedStatus = signal<ContractStatus | null>(null);
  readonly search = signal('');
  readonly showModal = signal(false);
  readonly saving = signal(false);
  readonly serverError = signal<string | null>(null);

  readonly statusOptions: { label: string; value: ContractStatus | null }[] = [
    { label: 'Todos', value: null },
    { label: 'Rascunho', value: 'RASCUNHO' },
    { label: 'Enviado', value: 'ENVIADO' },
    { label: 'Assinado', value: 'ASSINADO' },
    { label: 'Cancelado', value: 'CANCELADO' },
  ];

  readonly form = this.fb.nonNullable.group({
    templateCode: ['PRESTACAO_SERVICO', Validators.required],
    clientId: [0, [Validators.required, Validators.min(1)]],
    title: ['', Validators.required],
    serviceDescription: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    paymentTerms: [''],
  });

  ngOnInit() {
    this.loadContracts();
    if (this.route.snapshot.queryParamMap.get('novo') === 'true') {
      this.openNewModal();
    }
  }

  loadContracts() {
    const params: Record<string, string> = {};
    if (this.selectedStatus()) params['status'] = this.selectedStatus()!;
    if (this.search()) params['search'] = this.search();

    this.http
      .get<PageResponse<Contract>>(`${environment.apiUrl}/contracts`, { params })
      .subscribe((res) => this.contracts.set(res.content));
  }

  selectStatus(status: ContractStatus | null) {
    this.selectedStatus.set(status);
    this.loadContracts();
  }

  onSearch(e: Event) {
    this.search.set((e.target as HTMLInputElement).value);
    this.loadContracts();
  }

  openNewModal() {
    this.serverError.set(null);
    this.http
      .get<PageResponse<Client>>(`${environment.apiUrl}/clients`, { params: { active: 'true', size: '100' } })
      .subscribe((res) => this.activeClients.set(res.content));
    this.showModal.set(true);
  }

  isDateRangeInvalid(): boolean {
    const { startDate, endDate } = this.form.getRawValue();
    return Boolean(startDate && endDate && endDate < startDate);
  }

  saveContract() {
    if (this.form.invalid || this.isDateRangeInvalid()) return;
    this.saving.set(true);
    this.serverError.set(null);

    const raw = this.form.getRawValue();
    const payload: ContractRequest = {
      ...raw,
      amount: raw.amount.toFixed(2),
    };

    this.http.post<Contract>(`${environment.apiUrl}/contracts`, payload).subscribe({
      next: (created) => {
        this.toast.show(`Contrato ${created.code} criado com sucesso.`);
        this.saving.set(false);
        this.showModal.set(false);
        this.router.navigate(['/contratos', created.id]);
      },
      error: (err) => {
        this.serverError.set(err?.error?.message || 'Erro ao emitir contrato.');
        this.saving.set(false);
      },
    });
  }
}
