import { Component, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { forkJoin } from 'rxjs';

interface StatCard {
  label: string;
  value: number | string;
  icon: string;
  color: string;
  route: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, RouterLink],
  template: `
    <div class="page-container">
      <!-- Header -->
      <div class="dashboard-header mb-4">
        <div>
          <h2 class="page-title">Dashboard</h2>
          <p class="page-subtitle">Bienvenido, {{ auth.currentUser()?.nombres }} · {{ today }}</p>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        @for (stat of stats(); track stat.label) {
          <mat-card class="stat-card" [routerLink]="stat.route">
            <div class="stat-inner">
              <div class="stat-info">
                <p class="stat-label">{{ stat.label }}</p>
                <p class="stat-value">{{ stat.value }}</p>
              </div>
              <div class="stat-icon" [style.background]="stat.color + '20'">
                <mat-icon [style.color]="stat.color">{{ stat.icon }}</mat-icon>
              </div>
            </div>
          </mat-card>
        }
      </div>

      <!-- Quick actions -->
      <mat-card class="mt-4">
        <mat-card-header>
          <mat-card-title>Acciones rápidas</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="quick-actions">
            @for (action of quickActions; track action.label) {
              <button mat-stroked-button [routerLink]="action.route" class="action-btn">
                <mat-icon>{{ action.icon }}</mat-icon>
                {{ action.label }}
              </button>
            }
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .page-subtitle { color: var(--text-secondary); margin: 4px 0 0; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
    }
    .stat-card { cursor: pointer; transition: transform .2s, box-shadow .2s; }
    .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md) !important; }
    .stat-inner { display: flex; justify-content: space-between; align-items: center; padding: 8px; }
    .stat-label { font-size: 13px; color: var(--text-secondary); margin: 0 0 4px; }
    .stat-value { font-size: 28px; font-weight: 700; margin: 0; }
    .stat-icon {
      width: 52px; height: 52px;
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
    }
    .stat-icon mat-icon { font-size: 28px; }
    .quick-actions { display: flex; flex-wrap: wrap; gap: 12px; padding: 8px 0; }
    .action-btn { display: flex; align-items: center; gap: 8px; }
    .mt-4 { margin-top: 24px; }
  `]
})
export class DashboardComponent implements OnInit {
  stats = signal<StatCard[]>([]);
  today = new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  quickActions = [
    { label: 'Nueva Reserva', icon: 'add_circle', route: '/reservas' },
    { label: 'Check-In', icon: 'how_to_reg', route: '/checkin' },
    { label: 'Buscar Pasajero', icon: 'person_search', route: '/pasajeros' },
    { label: 'Ver Vuelos Hoy', icon: 'flight', route: '/vuelos' },
  ];

  constructor(private api: ApiService, public auth: AuthService) {}

  ngOnInit(): void {
    forkJoin({
      vuelos: this.api.getVuelos({ size: 1 }),
      reservas: this.api.getReservas({ size: 1 }),
      pasajeros: this.api.getPasajeros('', 0, 1),
      aeropuertos: this.api.getAeropuertos('', 0, 1),
    }).subscribe({
      next: ({ vuelos, reservas, pasajeros, aeropuertos }) => {
        this.stats.set([
          { label: 'Vuelos Programados', value: vuelos.totalElements, icon: 'flight', color: '#0d47a1', route: '/vuelos' },
          { label: 'Reservas Activas', value: reservas.totalElements, icon: 'book_online', color: '#2e7d32', route: '/reservas' },
          { label: 'Pasajeros Registrados', value: pasajeros.totalElements, icon: 'people', color: '#7b1fa2', route: '/pasajeros' },
          { label: 'Aeropuertos', value: aeropuertos.totalElements, icon: 'local_airport', color: '#e65100', route: '/aeropuertos' },
        ]);
      }
    });
  }
}
