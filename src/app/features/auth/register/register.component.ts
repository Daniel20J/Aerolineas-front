import { Component, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordsMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule, MatSelectModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="register-page">
      <div class="register-left">
        <div class="brand">
          <mat-icon class="brand-icon">flight_takeoff</mat-icon>
          <h1>AeroLine Enterprise</h1>
          <p>Sistema integral de gestión de aerolínea</p>
        </div>
        <div class="features">
          @for (f of features; track f.icon) {
            <div class="feature-item">
              <mat-icon>{{ f.icon }}</mat-icon>
              <span>{{ f.text }}</span>
            </div>
          }
        </div>
      </div>

      <div class="register-right">
        <mat-card class="register-card">
          <mat-card-header>
            <mat-card-title>Crear Cuenta</mat-card-title>
            <mat-card-subtitle>Completa el formulario para registrarte</mat-card-subtitle>
          </mat-card-header>

          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="form-row">
                <mat-form-field appearance="outline">
                  <mat-label>Nombres</mat-label>
                  <input matInput formControlName="nombres" autocomplete="given-name">
                  <mat-icon matPrefix>person</mat-icon>
                  @if (form.get('nombres')?.invalid && form.get('nombres')?.touched) {
                    <mat-error>Nombres requeridos</mat-error>
                  }
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Apellidos</mat-label>
                  <input matInput formControlName="apellidos" autocomplete="family-name">
                  <mat-icon matPrefix>person</mat-icon>
                  @if (form.get('apellidos')?.invalid && form.get('apellidos')?.touched) {
                    <mat-error>Apellidos requeridos</mat-error>
                  }
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Email</mat-label>
                <input matInput formControlName="email" type="email" autocomplete="email">
                <mat-icon matPrefix>email</mat-icon>
                @if (form.get('email')?.invalid && form.get('email')?.touched) {
                  <mat-error>Email inválido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Teléfono (opcional)</mat-label>
                <input matInput formControlName="telefono" autocomplete="tel">
                <mat-icon matPrefix>phone</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Rol</mat-label>
                <mat-select formControlName="idRol">
                  <mat-option [value]="3">Agente de Ventas</mat-option>
                  <mat-option [value]="2">Operador</mat-option>
                  <mat-option [value]="4">Supervisor</mat-option>
                  <mat-option [value]="1">Administrador</mat-option>
                </mat-select>
                <mat-icon matPrefix>badge</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Contraseña</mat-label>
                <input matInput formControlName="password"
                  [type]="showPass() ? 'text' : 'password'"
                  autocomplete="new-password">
                <mat-icon matPrefix>lock</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="showPass.set(!showPass())">
                  <mat-icon>{{ showPass() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                @if (form.get('password')?.invalid && form.get('password')?.touched) {
                  <mat-error>Mínimo 8 caracteres</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Confirmar Contraseña</mat-label>
                <input matInput formControlName="confirmPassword"
                  [type]="showConfirm() ? 'text' : 'password'"
                  autocomplete="new-password">
                <mat-icon matPrefix>lock_reset</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="showConfirm.set(!showConfirm())">
                  <mat-icon>{{ showConfirm() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                @if (form.hasError('passwordsMismatch') && form.get('confirmPassword')?.touched) {
                  <mat-error>Las contraseñas no coinciden</mat-error>
                }
              </mat-form-field>

              @if (error()) {
                <div class="error-alert">
                  <mat-icon>error_outline</mat-icon>
                  {{ error() }}
                </div>
              }

              <button mat-raised-button color="primary" type="submit"
                [disabled]="loading() || form.invalid" class="w-full submit-btn">
                @if (loading()) {
                  <mat-spinner diameter="20" color="accent"/>
                } @else {
                  <mat-icon>person_add</mat-icon>
                  Registrarse
                }
              </button>
            </form>
          </mat-card-content>

          <mat-card-footer>
            <p class="footer-text">
              ¿Ya tienes cuenta?
              <a routerLink="/auth/login" class="link">Iniciar sesión</a>
            </p>
          </mat-card-footer>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .register-page { min-height: 100vh; display: flex; }
    .register-left {
      flex: 1;
      background: linear-gradient(135deg, #0d2137 0%, #0d47a1 50%, #1565c0 100%);
      display: flex; flex-direction: column; justify-content: center;
      align-items: flex-start; padding: 60px; color: white;
    }
    .brand-icon { font-size: 64px; width: 64px; height: 64px; color: #64b5f6; }
    .brand h1 { font-size: 32px; margin: 16px 0 8px; font-weight: 700; }
    .brand p { font-size: 16px; opacity: .8; margin: 0 0 40px; }
    .feature-item { display: flex; align-items: center; gap: 12px; font-size: 15px; margin-bottom: 16px; opacity: .9; }
    .feature-item mat-icon { color: #64b5f6; }
    .register-right {
      width: 500px; display: flex; align-items: center; justify-content: center;
      background: var(--bg-primary); padding: 32px; overflow-y: auto;
    }
    .register-card { width: 100%; padding: 8px; }
    mat-card-title { font-size: 22px !important; font-weight: 700 !important; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
    mat-form-field { display: block; margin-bottom: 4px; }
    .submit-btn { height: 48px; font-size: 15px; margin-top: 8px; }
    .error-alert {
      display: flex; align-items: center; gap: 8px;
      background: #ffebee; color: #c62828;
      padding: 10px 14px; border-radius: 8px;
      margin-bottom: 12px; font-size: 13px;
    }
    .footer-text { text-align: center; font-size: 13px; color: #999; padding: 8px; margin: 0; }
    .link { color: #1976d2; text-decoration: none; font-weight: 600; }
    .link:hover { text-decoration: underline; }
    @media (max-width: 768px) {
      .register-left { display: none; }
      .register-right { width: 100%; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = signal(false);
  error = signal('');
  showPass = signal(false);
  showConfirm = signal(false);

  features = [
    { icon: 'flight', text: 'Gestión completa de vuelos y rutas' },
    { icon: 'book_online', text: 'Reservas en tiempo real' },
    { icon: 'confirmation_number', text: 'Generación de boarding pass PDF' },
    { icon: 'how_to_reg', text: 'Check-in digital integrado' },
    { icon: 'luggage', text: 'Control de equipaje' },
  ];

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = fb.group({
      nombres: ['', [Validators.required, Validators.maxLength(100)]],
      apellidos: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: [''],
      idRol: [3, Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordsMatch });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const { confirmPassword, ...data } = this.form.value;
    this.auth.register(data).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err.error?.message || 'Error al registrar usuario');
        this.loading.set(false);
      }
    });
  }
}
