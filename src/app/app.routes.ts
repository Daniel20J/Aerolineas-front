import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'vuelos',
        loadComponent: () => import('./features/vuelos/vuelos.component').then(m => m.VuelosComponent)
      },
      {
        path: 'reservas',
        loadComponent: () => import('./features/reservas/reservas.component').then(m => m.ReservasComponent)
      },
      {
        path: 'pasajeros',
        loadComponent: () => import('./features/pasajeros/pasajeros.component').then(m => m.PasajerosComponent)
      },
      {
        path: 'checkin',
        loadComponent: () => import('./features/checkin/checkin.component').then(m => m.CheckinComponent)
      },
      {
        path: 'tickets',
        loadComponent: () => import('./features/tickets/tickets.component').then(m => m.TicketsComponent)
      },
      {
        path: 'aeropuertos',
        loadComponent: () => import('./features/aeropuertos/aeropuertos.component').then(m => m.AeropuertosComponent)
      },
      {
        path: 'equipaje',
        loadComponent: () => import('./features/equipaje/equipaje.component').then(m => m.EquipajeComponent)
      },
      {
        path: 'pagos',
        loadComponent: () => import('./features/pagos/pagos.component').then(m => m.PagosComponent)
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./features/usuarios/usuarios.component').then(m => m.UsuariosComponent)
      },
      {
        path: 'rutas',
        loadComponent: () => import('./features/rutas/rutas.component').then(m => m.RutasComponent)
      },
      {
        path: 'aviones',
        loadComponent: () => import('./features/aviones/aviones.component').then(m => m.AvionesComponent)
      },
      {
        path: 'asientos',
        loadComponent: () => import('./features/asientos/asientos.component').then(m => m.AsientosComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '/auth/login' }
];
