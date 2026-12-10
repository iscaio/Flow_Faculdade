import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { Client, ClientRequest, PageResponse } from '../../core/models/api.models';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-clients-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="font-display font-bold text-2xl text-on-surface">Clientes</h1>
        <p class="text-sm text-muted">Gerencie sua carteira de contratantes PF e PJ</p>
      </div>
      <button (click)="openModal()" class="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-md hover:bg-blue-900">
        + Novo cliente
      </button>
    </div>

    <div class="bg-white rounded-xl border border-outline shadow-sm overflow-hidden">
      <div class="p-4 border-b border-outline flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          [value]="search()"
          (input)="onSearch($event)"
          placeholder="Buscar por nome ou CPF/CNPJ..."
          class="flex-1 px-3 py-2 rounded-md border border-outline text-sm"
        />
      </div>

      @if (clients().length === 0) {
        <div class="p-8 text-center text-sm text-muted">
          Nenhum cliente encontrado. Clique em "+ Novo cliente" para cadastrar.
        </div>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-surface border-b border-outline text-xs font-semibold uppercase text-muted">
                <th class="py-3 px-4">Nome / Razão Social</th>
                <th class="py-3 px-4">Documento</th>
                <th class="py-3 px-4">Contato</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline text-sm">
              @for (client of clients(); track client.id) {
                <tr class="hover:bg-surface/70">
                  <td class="py-3 px-4 font-medium">{{ client.name }}</td>
                  <td class="py-3 px-4 tabular-nums">{{ client.documentType }}: {{ client.document }}</td>
                  <td class="py-3 px-4 text-muted">{{ client.email || client.phone || '—' }}</td>
                  <td class="py-3 px-4">
                    <span
                      class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      [class.bg-green-100]="client.active"
                      [class.text-secondary]="client.active"
                      [class.bg-slate-200]="!client.active"
                      [class.text-muted]="!client.active"
                    >
                      {{ client.active ? 'Ativo' : 'Inativo' }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right space-x-2">
                    <button (click)="openModal(client)" class="text-primary font-semibold hover:underline text-xs">
                      Editar
                    </button>
                    @if (client.active) {
                      <button (click)="deactivate(client)" class="text-error font-semibold hover:underline text-xs">
                        Desativar
                      </button>
                    } @else {
                      <button (click)="reactivate(client)" class="text-secondary font-semibold hover:underline text-xs">
                        Reativar
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (showModal()) {
      <div class="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-outline">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-display font-bold text-xl">{{ editingId() ? 'Editar cliente' : 'Novo cliente' }}</h2>
            <button (click)="closeModal()" class="text-muted hover:text-on-surface">✕</button>
          </div>

          @if (serverError()) {
            <div class="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-error text-sm">
              {{ serverError() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="saveClient()" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase text-muted mb-1">Nome / Razão Social *</label>
              <input type="text" formControlName="name" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Tipo *</label>
                <select formControlName="documentType" class="w-full px-3 py-2 rounded-md border border-outline text-sm bg-white">
                  <option value="CPF">CPF</option>
                  <option value="CNPJ">CNPJ</option>
                </select>
              </div>
              <div class="col-span-2">
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Documento (apenas números) *</label>
                <input type="text" formControlName="document" class="w-full px-3 py-2 rounded-md border border-outline text-sm tabular-nums" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">E-mail</label>
                <input type="email" formControlName="email" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
              </div>
              <div>
                <label class="block text-xs font-semibold uppercase text-muted mb-1">Telefone</label>
                <input type="text" formControlName="phone" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase text-muted mb-1">Endereço completo</label>
              <input type="text" formControlName="address" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
            </div>

            <div class="flex justify-end gap-3 pt-2">
              <button type="button" (click)="closeModal()" class="px-4 py-2 border border-outline rounded-md text-sm font-semibold">
                Cancelar
              </button>
              <button type="submit" [disabled]="form.invalid || saving()" class="px-4 py-2 bg-primary text-white rounded-md text-sm font-semibold disabled:opacity-50">
                {{ saving() ? 'Salvando...' : 'Salvar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class ClientsPageComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly clients = signal<Client[]>([]);
  readonly search = signal('');
  readonly showModal = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly serverError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    documentType: ['CPF' as 'CPF' | 'CNPJ', Validators.required],
    document: ['', Validators.required],
    email: [''],
    phone: [''],
    address: [''],
  });

  ngOnInit() {
    this.loadClients();
  }

  loadClients() {
    const q = this.search();
    this.http
      .get<PageResponse<Client>>(`${environment.apiUrl}/clients`, { params: q ? { search: q } : {} })
      .subscribe((res) => this.clients.set(res.content));
  }

  onSearch(event: Event) {
    this.search.set((event.target as HTMLInputElement).value);
    this.loadClients();
  }

  openModal(client?: Client) {
    this.serverError.set(null);
    if (client) {
      this.editingId.set(client.id);
      this.form.patchValue({
        name: client.name,
        documentType: client.documentType,
        document: client.document,
        email: client.email || '',
        phone: client.phone || '',
        address: client.address || '',
      });
    } else {
      this.editingId.set(null);
      this.form.reset({ documentType: 'CPF' });
    }
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  saveClient() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.serverError.set(null);

    const payload: ClientRequest = this.form.getRawValue();
    const id = this.editingId();
    const req$ = id
      ? this.http.put<Client>(`${environment.apiUrl}/clients/${id}`, payload)
      : this.http.post<Client>(`${environment.apiUrl}/clients`, payload);

    req$.subscribe({
      next: () => {
        this.toast.show(id ? 'Cliente atualizado com sucesso.' : 'Cliente cadastrado com sucesso.');
        this.saving.set(false);
        this.closeModal();
        this.loadClients();
      },
      error: (err) => {
        this.serverError.set(err?.error?.message || 'Erro ao salvar cliente.');
        this.saving.set(false);
      },
    });
  }

  deactivate(client: Client) {
    if (!confirm(`Deseja desativar o cliente ${client.name}? Ele não poderá receber novos contratos.`)) return;
    this.http.delete(`${environment.apiUrl}/clients/${client.id}`).subscribe(() => {
      this.toast.show('Cliente desativado.');
      this.loadClients();
    });
  }

  reactivate(client: Client) {
    this.http.patch(`${environment.apiUrl}/clients/${client.id}/reactivate`, {}).subscribe(() => {
      this.toast.show('Cliente reativado.');
      this.loadClients();
    });
  }
}
