import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm no-print">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white flex items-center justify-between gap-3"
          [class.bg-secondary]="toast.type === 'success'"
          [class.bg-error]="toast.type === 'error'"
          [class.bg-primary]="toast.type === 'info'"
        >
          <span>{{ toast.text }}</span>
          <button (click)="toastService.dismiss(toast.id)" class="opacity-80 hover:opacity-100 text-xs font-bold">✕</button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
