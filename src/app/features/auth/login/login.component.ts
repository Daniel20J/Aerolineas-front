import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="login-page">
      <div class="login-left">
        <div class="login-brand">
          <mat-icon class="brand-icon">flight_takeoff</mat-icon>
          <h1>AeroLine Enterprise</h1>
          <p>Sistema integral de gestión de aerolínea</p>
        </div>
        <div class="login-features">
          @for (f of features; track f.icon) {
            <div class="feature-item">
              <mat-icon>{{ f.icon }}</mat-icon>
              <span>{{ f.text }}</span>
            </div>
          }
        </div>
      </div>

      <div class="login-right">
        <mat-card class="login-card">
          <mat-card-header>
            <mat-card-title>Iniciar Sesión</mat-card-title>
            <mat-card-subtitle>Ingresa tus credenciales para continuar</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Email</mat-label>
                <input matInput formControlName="email" type="email" placeholder="correo@empresa.com" autocomplete="email">
                <mat-icon matPrefix>email</mat-icon>
                @if (form.get('email')?.invalid && form.get('email')?.touched) {
                  <mat-error>Email inválido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Contraseña</mat-label>
                <input matInput formControlName="password"
                  [type]="showPass() ? 'text' : 'password'"
                  autocomplete="current-password">
                <mat-icon matPrefix>lock</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="showPass.set(!showPass())">
                  <mat-icon>{{ showPass() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </mat-form-field>

              @if (error()) {
                <div class="error-alert">
                  <mat-icon>error_outline</mat-icon>
                  {{ error() }}
                </div>
              }

              <button mat-raised-button color="primary" type="submit"
                [disabled]="loading() || form.invalid" class="w-full login-btn">
                @if (loading()) {
                  <mat-spinner diameter="20" color="accent"/>
                } @else {
                  <mat-icon>login</mat-icon>
                  Ingresar
                }
              </button>
            </form>
          </mat-card-content>

          <mat-card-footer>
            <p class="login-hint">
              ¿No tienes cuenta?
              <a routerLink="/auth/register" class="register-link">Regístrate aquí</a>
            </p>
          </mat-card-footer>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
    }
    .login-left {
      flex: 1;
      background: linear-gradient(135deg, #0d2137 0%, #0d47a1 50%, #1565c0 100%);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      padding: 60px;
      color: white;
    }
    .brand-icon { font-size: 64px; width: 64px; height: 64px; color: #64b5f6; }
    .login-brand h1 { font-size: 32px; margin: 16px 0 8px; font-weight: 700; }
    .login-brand p { font-size: 16px; opacity: .8; margin: 0 0 40px; }
    .feature-item {
      display: flex; align-items: center; gap: 12px;
      font-size: 15px; margin-bottom: 16px; opacity: .9;
    }
    .feature-item mat-icon { color: #64b5f6; }
    .login-right {
      width: 440px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-primary);
      padding: 40px;
    }
    .login-card {
      width: 100%;
      padding: 8px;
    }
    mat-card-title { font-size: 22px !important; font-weight: 700 !important; }
    mat-form-field { display: block; margin-bottom: 8px; }
    .login-btn { height: 48px; font-size: 15px; margin-top: 8px; }
    .error-alert {
      display: flex; align-items: center; gap: 8px;
      background: #ffebee; color: #c62828;
      padding: 10px 14px; border-radius: 8px;
      margin-bottom: 12px; font-size: 13px;
    }
    .login-hint {
      text-align: center; font-size: 13px;
      color: #999; padding: 8px; margin: 0;
    }
    .register-link { color: #1976d2; text-decoration: none; font-weight: 600; }
    .register-link:hover { text-decoration: underline; }
    @media (max-width: 768px) {
      .login-left { display: none; }
      .login-right { width: 100%; }
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = signal(false);
  error = signal('');
  showPass = signal(false);

  features = [
    { icon: 'flight', text: 'Gestión completa de vuelos y rutas' },
    { icon: 'book_online', text: 'Reservas en tiempo real' },
    { icon: 'confirmation_number', text: 'Generación de boarding pass PDF' },
    { icon: 'how_to_reg', text: 'Check-in digital integrado' },
    { icon: 'luggage', text: 'Control de equipaje' },
  ];

  constructor(fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = fb.group({
      email: ['admin@aerolinea.com', [Validators.required, Validators.email]],
      password: ['Admin1234!', [Validators.required, Validators.minLength(6)]]
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.form.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err.error?.message || 'Credenciales incorrectas');
        this.loading.set(false);
      }
    });
  }
}
