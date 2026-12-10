import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { ContractDraft } from '../../core/models/api.models';

@Component({
  selector: 'app-contract-draft-page',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  template: `
    @if (draft(); as d) {
      <div class="max-w-3xl mx-auto">
        <div class="flex items-center justify-between mb-6 no-print">
          <a [routerLink]="['/contratos', d.id]" class="text-sm font-semibold text-primary hover:underline">
            ← Voltar aos detalhes
          </a>
          <button (click)="print()" class="px-4 py-2 bg-primary text-white text-sm font-semibold rounded-md hover:bg-blue-900">
            Imprimir / Salvar PDF
          </button>
        </div>

        <div class="bg-white p-10 md:p-14 rounded-xl border border-outline shadow-sm print-sheet relative overflow-hidden">
          @if (d.status === 'CANCELADO') {
            <div class="pointer-events-none select-none fixed inset-0 flex items-center justify-center opacity-15">
              <span class="text-7xl font-display font-bold text-error -rotate-45 tracking-widest">CANCELADO</span>
            </div>
          }

          <div class="text-center border-b border-outline pb-6 mb-8">
            <h1 class="font-display font-bold text-2xl uppercase tracking-wide text-on-surface">
              CONTRATO DE PRESTAÇÃO DE SERVIÇOS
            </h1>
            <p class="text-sm font-semibold text-muted mt-1 tabular-nums">Nº {{ d.code }}</p>
          </div>

          <div class="space-y-6 text-sm leading-relaxed text-on-surface">
            <section>
              <p>
                <strong>CONTRATANTE:</strong> {{ d.client.name }}, inscrito(a) no {{ d.client.documentType }} sob o nº
                <span class="tabular-nums">{{ d.client.document }}</span>
                @if (d.client.address) {
                  , com endereço em {{ d.client.address }}
                }
                .
              </p>
              <p class="mt-2">
                <strong>CONTRATADO:</strong> {{ d.contractor.name }}, e-mail {{ d.contractor.email }}.
              </p>
            </section>

            <section>
              <h2 class="font-display font-bold uppercase text-sm tracking-wide mb-1">CLÁUSULA 1ª — DO OBJETO</h2>
              <p class="whitespace-pre-line">{{ d.serviceDescription }}</p>
            </section>

            <section>
              <h2 class="font-display font-bold uppercase text-sm tracking-wide mb-1">CLÁUSULA 2ª — DO VALOR E PAGAMENTO</h2>
              <p>
                Pelos serviços descritos na Cláusula 1ª, o CONTRATANTE pagará ao CONTRATADO o valor total de
                <strong class="tabular-nums">{{ +d.amount | currency: 'BRL' }}</strong>.
              </p>
              @if (d.paymentTerms) {
                <p class="mt-1">Condições de pagamento: {{ d.paymentTerms }}.</p>
              }
            </section>

            <section>
              <h2 class="font-display font-bold uppercase text-sm tracking-wide mb-1">CLÁUSULA 3ª — DA VIGÊNCIA</h2>
              <p class="tabular-nums">
                O presente instrumento vigorará de <strong>{{ d.startDate | date: 'dd/MM/yyyy' }}</strong> até
                <strong>{{ d.endDate | date: 'dd/MM/yyyy' }}</strong>.
              </p>
            </section>
          </div>

          <div class="grid grid-cols-2 gap-12 mt-20 pt-8 text-center text-xs">
            <div>
              <div class="border-t border-on-surface pt-2 font-semibold">{{ d.client.name }}</div>
              <p class="text-muted">CONTRATANTE</p>
            </div>
            <div>
              <div class="border-t border-on-surface pt-2 font-semibold">{{ d.contractor.name }}</div>
              <p class="text-muted">CONTRATADO</p>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ContractDraftPageComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);

  readonly draft = signal<ContractDraft | null>(null);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.http.get<ContractDraft>(`${environment.apiUrl}/contracts/${id}/draft`).subscribe((res) => this.draft.set(res));
    }
  }

  print() {
    window.print();
  }
}
