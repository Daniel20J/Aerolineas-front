import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatRippleModule } from '@angular/material/core';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatRippleModule],
  template: `
    <div class="sidebar">
      <!-- Logo -->
      <div class="sidebar-logo">
        <mat-icon class="logo-icon">flight</mat-icon>
        <span class="logo-text">AeroLine</span>
        <span class="logo-sub">Enterprise</span>
      </div>

      <!-- Nav -->
      <nav class="sidebar-nav">
        @for (item of visibleItems(); track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="active"
            class="nav-item"
            matRipple
            (click)="menuClick.emit()">
            <mat-icon class="nav-icon">{{ item.icon }}</mat-icon>
            <span class="nav-label">{{ item.label }}</span>
          </a>
        }
      </nav>

      <!-- Footer -->
      <div class="sidebar-footer">
        <div class="user-info">
          <mat-icon>account_circle</mat-icon>
          <div>
            <p class="user-name">{{ auth.currentUser()?.nombres }}</p>
            <p class="user-role">{{ auth.currentUser()?.rol }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--sidebar-bg);
      color: rgba(255,255,255,.87);
    }
    .sidebar-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 20px 20px 16px;
      border-bottom: 1px solid rgba(255,255,255,.1);
    }
    .logo-icon { color: #64b5f6; font-size: 28px; }
    .logo-text { font-size: 18px; font-weight: 700; color: #fff; }
    .logo-sub { font-size: 10px; color: rgba(255,255,255,.5); margin-top: 2px; }
    .sidebar-nav {
      flex: 1;
      padding: 12px 8px;
      overflow-y: auto;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      color: rgba(255,255,255,.7);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      transition: all .2s;
      margin-bottom: 2px;
    }
    .nav-item:hover { background: rgba(255,255,255,.08); color: #fff; }
    .nav-item.active {
      background: rgba(100,181,246,.15);
      color: #64b5f6;
    }
    .nav-item.active .nav-icon { color: #64b5f6; }
    .nav-icon { font-size: 20px; width: 20px; color: rgba(255,255,255,.5); }
    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid rgba(255,255,255,.1);
    }
    .user-info { display: flex; align-items: center; gap: 10px; color: rgba(255,255,255,.7); }
    .user-name { font-size: 13px; font-weight: 600; margin: 0; color: #fff; }
    .user-role { font-size: 11px; margin: 0; color: rgba(255,255,255,.5); text-transform: uppercase; }
  `]
})
export class SidebarComponent {
  menuClick = output<void>();

  private readonly navItems: NavItem[] = [
    { label: 'Dashboard',     icon: 'dashboard',       route: '/dashboard' },
    { label: 'Vuelos',        icon: 'flight',          route: '/vuelos' },
    { label: 'Reservas',      icon: 'book_online',     route: '/reservas' },
    { label: 'Pasajeros',     icon: 'people',          route: '/pasajeros' },
    { label: 'Tickets',       icon: 'confirmation_number', route: '/tickets' },
    { label: 'Check-In',      icon: 'how_to_reg',      route: '/checkin' },
    { label: 'Equipaje',      icon: 'luggage',         route: '/equipaje' },
    { label: 'Aeropuertos',   icon: 'local_airport',   route: '/aeropuertos' },
    { label: 'Pagos',         icon: 'payments',        route: '/pagos' },
    { label: 'Usuarios',      icon: 'manage_accounts', route: '/usuarios',  roles: ['ADMIN'] },
    { label: 'Rutas',         icon: 'alt_route',       route: '/rutas',     roles: ['ADMIN'] },
    { label: 'Aviones',       icon: 'airplanemode_active', route: '/aviones', roles: ['ADMIN'] },
    { label: 'Asientos',      icon: 'event_seat',      route: '/asientos',  roles: ['ADMIN'] },
  ];

  constructor(public auth: AuthService) {}

  visibleItems() {
    const rol = this.auth.userRol();
    return this.navItems.filter(item =>
      !item.roles || item.roles.includes(rol)
    );
  }
}
