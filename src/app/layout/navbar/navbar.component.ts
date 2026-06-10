import { Component, output } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [MatToolbarModule, MatIconModule, MatButtonModule, MatMenuModule, MatTooltipModule, MatDividerModule, RouterLink],
  template: `
    <mat-toolbar class="navbar">
      <button mat-icon-button (click)="menuToggle.emit()" matTooltip="Menú">
        <mat-icon>menu</mat-icon>
      </button>

      <span class="navbar-title">
        <mat-icon class="title-icon">flight_takeoff</mat-icon>
        Sistema de Aerolínea
      </span>

      <span class="spacer"></span>

      <!-- Theme toggle -->
      <button mat-icon-button (click)="theme.toggle()" [matTooltip]="theme.isDark() ? 'Modo claro' : 'Modo oscuro'">
        <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
      </button>

      <!-- User menu -->
      <button mat-button [matMenuTriggerFor]="userMenu" class="user-btn">
        <mat-icon>account_circle</mat-icon>
        <span class="user-name hide-mobile">{{ auth.currentUser()?.nombres }}</span>
        <mat-icon>arrow_drop_down</mat-icon>
      </button>

      <mat-menu #userMenu="matMenu">
        <div class="menu-header">
          <p>{{ auth.currentUser()?.email }}</p>
          <span class="badge badge-info">{{ auth.currentUser()?.rol }}</span>
        </div>
        <mat-divider></mat-divider>
        <button mat-menu-item (click)="auth.logout()">
          <mat-icon>logout</mat-icon>
          Cerrar sesión
        </button>
      </mat-menu>
    </mat-toolbar>
  `,
  styles: [`
    .navbar {
      background: var(--header-bg);
      color: white;
      height: var(--header-height);
      position: sticky;
      top: 0;
      z-index: 100;
      box-shadow: 0 2px 8px rgba(0,0,0,.2);
    }
    .navbar-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
      margin-left: 8px;
    }
    .title-icon { font-size: 20px; }
    .spacer { flex: 1; }
    .user-btn { color: white; display: flex; align-items: center; gap: 4px; }
    .user-name { font-size: 13px; font-weight: 500; }
    .menu-header { padding: 8px 16px; }
    .menu-header p { margin: 0 0 4px; font-size: 12px; color: #666; }
  `]
})
export class NavbarComponent {
  menuToggle = output<void>();
  constructor(public auth: AuthService, public theme: ThemeService) {}
}
