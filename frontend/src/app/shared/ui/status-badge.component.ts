import { Component, input, computed } from '@angular/core';
import { ContractStatus } from '../../core/models/api.models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span [class]="badgeClasses()" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide">
      {{ status() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<ContractStatus>();

  readonly badgeClasses = computed(() => {
    switch (this.status()) {
      case 'RASCUNHO':
        return 'bg-slate-200 text-muted';
      case 'ENVIADO':
        return 'bg-blue-100 text-primary';
      case 'ASSINADO':
        return 'bg-green-100 text-secondary';
      case 'CANCELADO':
        return 'bg-red-100 text-error';
    }
  });
}
