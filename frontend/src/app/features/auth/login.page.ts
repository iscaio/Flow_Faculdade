import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col md:flex-row bg-surface">
      <div class="bg-primary text-white p-8 md:w-5/12 md:flex md:flex-col md:justify-center md:px-14">
        <h1 class="font-display font-bold text-3xl tracking-tight">ContractFlow</h1>
        <p class="mt-3 text-blue-100 text-base">
          Clientes e contratos organizados, vencimentos sob controle.
        </p>
        <ul class="hidden md:block mt-8 space-y-3 text-sm text-blue-100">
          <li>• Contratos a partir de modelos padronizados</li>
          <li>• Ciclo de vida controlado por status</li>
          <li>• Alerta automático de vencimento em 30 dias</li>
        </ul>
      </div>

      <div class="flex-1 flex items-center justify-center p-6 md:p-12">
        <div class="w-full max-w-md bg-white p-8 rounded-xl border border-outline shadow-sm">
          <h2 class="font-display font-bold text-2xl text-on-surface">Entrar</h2>
          <p class="text-sm text-muted mt-1">Acesse sua carteira de contratos</p>

          @if (errorMessage()) {
            <div class="mt-4 p-3 rounded-md bg-red-50 border border-red-200 text-error text-sm font-medium">
              {{ errorMessage() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">E-mail</label>
              <input
                type="email"
                formControlName="email"
                placeholder="voce@exemplo.com"
                class="w-full px-3 py-2 rounded-md border border-outline focus:outline-none focus:border-primary text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">Senha</label>
              <input
                type="password"
                formControlName="password"
                placeholder="••••••••"
                class="w-full px-3 py-2 rounded-md border border-outline focus:outline-none focus:border-primary text-sm"
              />
            </div>

            <button
              type="submit"
              [disabled]="form.invalid || loading()"
              class="w-full py-2.5 px-4 bg-primary text-white font-semibold text-sm rounded-md hover:bg-blue-900 disabled:opacity-50 transition"
            >
              {{ loading() ? 'Entrando...' : 'Entrar' }}
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-muted">
            Não tem conta?
            <a routerLink="/cadastro" class="text-primary font-semibold hover:underline">Criar conta</a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMessage.set(null);

    const { email, password } = this.form.getRawValue();
    this.authService.login(email, password).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error: () => {
        this.errorMessage.set('E-mail ou senha inválidos.');
        this.loading.set(false);
      },
    });
  }
}
