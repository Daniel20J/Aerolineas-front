import { Component, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DatePipe } from '@angular/common';
import { Ticket } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatTableModule, MatPaginatorModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatChipsModule, MatTooltipModule, DatePipe
  ],
  template: `
    <div class="page-container">
      <div class="page-header mb-4">
        <h2 class="page-title">Tickets</h2>
        <span class="subtitle">Consulta tickets por número o pasajero</span>
      </div>

      <!-- Búsqueda por número de ticket -->
      <mat-card class="mb-4">
        <mat-card-content class="pt-3">
          <form [formGroup]="form" (ngSubmit)="buscar()" class="search-row">
            <mat-form-field appearance="outline" class="field-grow">
              <mat-label>Número de Ticket</mat-label>
              <input matInput formControlName="numeroTicket" placeholder="TKT..." autocomplete="off">
              <mat-icon matSuffix>confirmation_number</mat-icon>
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit" [disabled]="loading()">
              <mat-icon>search</mat-icon> Buscar
            </button>
            @if (ticketBuscado()) {
              <button mat-stroked-button type="button" (click)="limpiar()">
                <mat-icon>clear</mat-icon> Limpiar
              </button>
            }
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Resultado de búsqueda individual -->
      @if (ticketBuscado()) {
        <mat-card class="mb-4 ticket-detail-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>flight_takeoff</mat-icon>
            <mat-card-title>{{ ticketBuscado()!.numeroTicket }}</mat-card-title>
            <mat-card-subtitle>{{ ticketBuscado()!.origenIata }} → {{ ticketBuscado()!.destinoIata }} · {{ ticketBuscado()!.numeroVuelo }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="detail-label">Pasajero</span>
                <strong>{{ ticketBuscado()!.nombrePasajero }}</strong>
              </div>
              <div class="detail-item">
                <span class="detail-label">Documento</span>
                <span>{{ ticketBuscado()!.documentoPasajero }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Asiento</span>
                <strong class="asiento">{{ ticketBuscado()!.codigoAsiento }}</strong>
              </div>
              <div class="detail-item">
                <span class="detail-label">Clase</span>
                <span>{{ ticketBuscado()!.clase }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Salida</span>
                <span>{{ ticketBuscado()!.fechaSalida | date:'dd/MM/yyyy HH:mm' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Gate</span>
                <span>{{ ticketBuscado()!.gate ?? '-' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Estado</span>
                <span [class]="badgeClass(ticketBuscado()!.estado)">{{ ticketBuscado()!.estado }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Clase</span>
                <span>{{ ticketBuscado()!.clase }}</span>
              </div>
            </div>

            @if (ticketBuscado()!.qrCode) {
              <div class="qr-section">
                <img [src]="ticketBuscado()!.qrCode" alt="QR" class="qr-img">
              </div>
            }

            <div class="actions-row mt-3">
              <button mat-raised-button color="primary" (click)="descargar(ticketBuscado()!.idTicket, ticketBuscado()!.numeroTicket)">
                <mat-icon>download</mat-icon> Boarding Pass PDF
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      }

      @if (loading()) {
        <div class="loading-center">
          <mat-spinner diameter="40"/>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header { display: flex; flex-direction: column; gap: 4px; }
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .subtitle { color: var(--text-secondary); font-size: 14px; }
    .search-row { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
    .field-grow { flex: 1; min-width: 200px; }
    .detail-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
    .detail-item { display: flex; flex-direction: column; gap: 4px; }
    .detail-label { font-size: 11px; text-transform: uppercase; color: var(--text-secondary); }
    .asiento { font-size: 18px; color: var(--primary); }
    .qr-section { text-align: center; padding: 16px 0; }
    .qr-img { width: 120px; height: 120px; border-radius: 8px; border: 1px solid var(--border-color); }
    .actions-row { display: flex; gap: 8px; }
    .loading-center { display: flex; justify-content: center; padding: 32px; }
    .mb-4 { margin-bottom: 16px; }
    .mt-3 { margin-top: 12px; }
    .pt-3 { padding-top: 12px; }
  `]
})
export class TicketsComponent {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  form: FormGroup = this.fb.group({ numeroTicket: [''] });
  loading = signal(false);
  ticketBuscado = signal<Ticket | null>(null);

  buscar(): void {
    const numero = this.form.value.numeroTicket?.trim();
    if (!numero) return;
    this.loading.set(true);
    this.api.getTicketByNumero(numero).subscribe({
      next: t => { this.ticketBuscado.set(t); this.loading.set(false); },
      error: () => {
        this.snack.open('Ticket no encontrado', 'OK', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  limpiar(): void {
    this.ticketBuscado.set(null);
    this.form.reset();
  }

  descargar(id: number, numero: string): void {
    this.api.getBoardingPass(id).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `boarding-pass-${numero}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.snack.open('Error al descargar boarding pass', 'OK', { duration: 3000 })
    });
  }

  badgeClass(estado: string): string {
    const map: Record<string, string> = {
      'EMITIDO': 'badge badge-info',
      'CHECKIN_REALIZADO': 'badge badge-success',
      'EMBARCADO': 'badge badge-primary',
      'CANCELADO': 'badge badge-danger',
      'NO_SHOW': 'badge badge-warning'
    };
    return map[estado] ?? 'badge';
  }
}
