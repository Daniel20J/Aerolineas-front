import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, MatChipsModule],
  template: `
    <div class="page-container">
      <div class="mb-4">
        <h2 class="page-title">Usuarios</h2>
        <p class="page-subtitle">Gestión de usuarios del sistema</p>
      </div>

      <mat-card class="profile-card">
        <mat-card-header>
          <div class="avatar" mat-card-avatar>
            <mat-icon>account_circle</mat-icon>
          </div>
          <mat-card-title>{{ user()?.nombres }} {{ user()?.apellidos }}</mat-card-title>
          <mat-card-subtitle>{{ user()?.email }}</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content class="profile-content">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Rol</span>
              <mat-chip-set>
                <mat-chip [class]="'role-' + user()?.rol?.toLowerCase()">
                  <mat-icon matChipAvatar>shield</mat-icon>
                  {{ user()?.rol }}
                </mat-chip>
              </mat-chip-set>
            </div>

            <div class="info-item">
              <span class="info-label">ID de usuario</span>
              <span class="info-value">#{{ user()?.userId }}</span>
            </div>

            <div class="info-item">
              <span class="info-label">Correo electrónico</span>
              <span class="info-value">{{ user()?.email }}</span>
            </div>

            <div class="info-item">
              <span class="info-label">Tipo de token</span>
              <span class="info-value">{{ user()?.tokenType }}</span>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .page-subtitle { color: var(--text-secondary); margin: 4px 0 0; }
    .profile-card { max-width: 600px; }
    .avatar mat-icon { font-size: 40px; width: 40px; height: 40px; color: #0d47a1; }
    .profile-content { padding-top: 16px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; padding: 8px 0; }
    .info-item { display: flex; flex-direction: column; gap: 6px; }
    .info-label { font-size: 11px; font-weight: 600; text-transform: uppercase; color: var(--text-secondary); letter-spacing: .5px; }
    .info-value { font-size: 15px; font-weight: 500; }
    .role-admin mat-icon { color: #d32f2f; }
    .role-operador mat-icon { color: #1976d2; }
    .role-agente mat-icon { color: #388e3c; }
    .role-supervisor mat-icon { color: #f57c00; }
  `]
})
export class UsuariosComponent {
  auth = inject(AuthService);
  user = this.auth.currentUser;
}
