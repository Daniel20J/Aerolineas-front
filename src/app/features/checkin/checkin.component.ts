import { Component, signal, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Checkin, Ticket } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-checkin',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSnackBarModule,
    MatDividerModule, MatProgressSpinnerModule, DatePipe
  ],
  template: `
    <div class="page-container">
      <h2 class="page-title mb-4">Check-In de Pasajeros</h2>

      <div class="checkin-layout">
        <!-- Búsqueda -->
        <mat-card class="search-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>search</mat-icon>
            <mat-card-title>Buscar Ticket</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="buscarTicket()">
              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Número de Ticket</mat-label>
                <input matInput formControlName="numeroTicket" placeholder="TKT..." autocomplete="off">
                <mat-icon matSuffix>confirmation_number</mat-icon>
              </mat-form-field>
              <button mat-raised-button color="primary" type="submit"
                [disabled]="loading() || form.invalid" class="w-full">
                @if (loading()) {
                  <mat-spinner diameter="18"/>
                } @else {
                  <mat-icon>search</mat-icon> Buscar
                }
              </button>
            </form>
          </mat-card-content>
        </mat-card>

        <!-- Resultado -->
        @if (ticket()) {
          <mat-card class="ticket-card">
            <mat-card-header>
              <mat-icon mat-card-avatar color="primary">flight</mat-icon>
              <mat-card-title>{{ ticket()!.numeroVuelo }}</mat-card-title>
              <mat-card-subtitle>{{ ticket()!.origenIata }} → {{ ticket()!.destinoIata }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div class="ticket-info">
                <div class="info-row">
                  <span class="info-label">Pasajero</span>
                  <strong>{{ ticket()!.nombrePasajero }}</strong>
                </div>
                <div class="info-row">
                  <span class="info-label">Documento</span>
                  <span>{{ ticket()!.documentoPasajero }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Asiento</span>
                  <strong class="asiento">{{ ticket()!.codigoAsiento }}</strong>
                </div>
                <div class="info-row">
                  <span class="info-label">Clase</span>
                  <span>{{ ticket()!.clase }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Salida</span>
                  <span>{{ ticket()!.fechaSalida | date:'dd/MM/yyyy HH:mm' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Puerta</span>
                  <strong>{{ ticket()!.gate ?? '-' }}</strong>
                </div>
                <div class="info-row">
                  <span class="info-label">Estado Ticket</span>
                  <span [class]="'badge ' + (ticket()!.estado === 'CHECKIN_REALIZADO' ? 'badge-success' : 'badge-info')">
                    {{ ticket()!.estado }}
                  </span>
                </div>
              </div>

              @if (ticket()!.qrCode) {
                <div class="qr-container">
                  <img [src]="ticket()!.qrCode" alt="QR Code" class="qr-img">
                </div>
              }

              <mat-divider class="my-3"/>

              @if (checkinRealizado()) {
                <div class="success-banner">
                  <mat-icon>check_circle</mat-icon>
                  Check-in realizado exitosamente
                </div>
              } @else if (ticket()!.estado !== 'CHECKIN_REALIZADO') {
                <button mat-raised-button color="primary" class="w-full checkin-btn"
                  (click)="realizarCheckin()" [disabled]="loadingCheckin()">
                  @if (loadingCheckin()) {
                    <mat-spinner diameter="20"/>
                  } @else {
                    <mat-icon>how_to_reg</mat-icon> Realizar Check-In
                  }
                </button>
              }

              <button mat-stroked-button class="w-full mt-2" (click)="descargarBoardingPass()">
                <mat-icon>download</mat-icon> Descargar Boarding Pass PDF
              </button>
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .checkin-layout { display: grid; grid-template-columns: 360px 1fr; gap: 24px; align-items: start; }
    .info-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-color); }
    .info-label { font-size: 12px; color: var(--text-secondary); text-transform: uppercase; }
    .asiento { font-size: 20px; color: var(--primary); }
    .qr-container { text-align: center; padding: 16px 0; }
    .qr-img { width: 140px; height: 140px; border: 1px solid var(--border-color); border-radius: 8px; }
    .success-banner {
      display: flex; align-items: center; gap: 8px;
      background: #e8f5e9; color: #2e7d32;
      padding: 12px 16px; border-radius: 8px; margin-bottom: 8px;
      font-weight: 600;
    }
    .checkin-btn { height: 48px; font-size: 15px; }
    .my-3 { margin: 12px 0; }
    .mt-2 { margin-top: 8px; }
    @media (max-width: 768px) {
      .checkin-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class CheckinComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);

  form: FormGroup = this.fb.group({ numeroTicket: ['', Validators.required] });
  loading = signal(false);
  loadingCheckin = signal(false);
  ticket = signal<Ticket | null>(null);
  checkinRealizado = signal(false);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const ticket = params['ticket'];
      if (ticket) {
        this.form.patchValue({ numeroTicket: ticket });
        this.buscarTicket();
      }
    });
  }

  buscarTicket(): void {
    this.loading.set(true);
    this.checkinRealizado.set(false);
    const numero = this.form.value.numeroTicket;
    this.api.getTicketByNumero(numero).subscribe({
      next: t => { this.ticket.set(t); this.loading.set(false); },
      error: () => {
        this.snack.open('Ticket no encontrado', 'OK', { duration: 3000 });
        this.loading.set(false);
      }
    });
  }

  realizarCheckin(): void {
    if (!this.ticket()) return;
    this.loadingCheckin.set(true);
    const usuario = this.auth.currentUser()?.email ?? 'SISTEMA';
    this.api.realizarCheckin(this.ticket()!.idTicket, usuario).subscribe({
      next: () => {
        this.checkinRealizado.set(true);
        this.snack.open('Check-in realizado con éxito', 'OK', { duration: 4000 });
        this.loadingCheckin.set(false);
      },
      error: (err) => {
        this.snack.open(err.error?.message || 'Error al realizar check-in', 'OK', { duration: 4000 });
        this.loadingCheckin.set(false);
      }
    });
  }

  descargarBoardingPass(): void {
    if (!this.ticket()) return;
    this.api.getBoardingPass(this.ticket()!.idTicket).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `boarding-pass-${this.ticket()!.numeroTicket}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
