import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-surface p-6">
      <div class="w-full max-w-md bg-white p-8 rounded-xl border border-outline shadow-sm">
        <span class="text-xs font-bold uppercase tracking-wider text-primary">ContractFlow</span>
        <h1 class="font-display font-bold text-2xl text-on-surface mt-1">Criar conta</h1>
        <p class="text-sm text-muted mt-1">Cadastre-se como prestador de serviço</p>

        @if (errorMessage()) {
          <div class="mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-error text-sm">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-4">
          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">Nome completo</label>
            <input type="text" formControlName="name" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">E-mail</label>
            <input type="email" formControlName="email" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
          </div>

          <div>
            <label class="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">Senha (mín. 6 caracteres)</label>
            <input type="password" formControlName="password" class="w-full px-3 py-2 rounded-md border border-outline text-sm" />
          </div>

          <button
            type="submit"
            [disabled]="form.invalid || loading()"
            class="w-full py-2.5 px-4 bg-primary text-white font-semibold text-sm rounded-md hover:bg-blue-900 disabled:opacity-50"
          >
            {{ loading() ? 'Criando conta...' : 'Cadastrar' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-muted">
          Já possui conta?
          <a routerLink="/login" class="text-primary font-semibold hover:underline">Entrar</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMessage.set(null);

    const { name, email, password } = this.form.getRawValue();
    this.authService.register(name, email, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Não foi possível criar a conta.');
        this.loading.set(false);
      },
    });
  }
}
