import { Component, signal, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DecimalPipe } from '@angular/common';
import { Equipaje, Ticket } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-equipaje',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDividerModule, MatTooltipModule, DecimalPipe
  ],
  template: `
    <div class="page-container">
      <h2 class="page-title mb-4">Gestión de Equipaje</h2>

      <div class="equipaje-layout">
        <!-- Panel izquierdo: búsqueda y registro -->
        <div class="left-panel">
          <!-- Buscar Ticket -->
          <mat-card class="mb-4">
            <mat-card-header>
              <mat-icon mat-card-avatar>search</mat-icon>
              <mat-card-title>Buscar Ticket</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <form [formGroup]="busquedaForm" (ngSubmit)="buscarTicket()">
                <mat-form-field appearance="outline" class="w-full">
                  <mat-label>Número de Ticket</mat-label>
                  <input matInput formControlName="numeroTicket" placeholder="TKT..." autocomplete="off">
                  <mat-icon matSuffix>confirmation_number</mat-icon>
                </mat-form-field>
                <button mat-raised-button color="primary" type="submit"
                  [disabled]="loadingTicket() || busquedaForm.invalid" class="w-full">
                  @if (loadingTicket()) { <mat-spinner diameter="18"/> } @else { <mat-icon>search</mat-icon> Buscar }
                </button>
              </form>
            </mat-card-content>
          </mat-card>

          <!-- Info del Ticket -->
          @if (ticket()) {
            <mat-card class="mb-4">
              <mat-card-header>
                <mat-icon mat-card-avatar>person</mat-icon>
                <mat-card-title>{{ ticket()!.nombrePasajero }}</mat-card-title>
                <mat-card-subtitle>{{ ticket()!.numeroVuelo }} · {{ ticket()!.origenIata }} → {{ ticket()!.destinoIata }}</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="ticket-row">
                  <span class="ticket-label">Ticket</span>
                  <strong>{{ ticket()!.numeroTicket }}</strong>
                </div>
                <div class="ticket-row">
                  <span class="ticket-label">Asiento</span>
                  <strong>{{ ticket()!.codigoAsiento }}</strong>
                </div>
                <div class="ticket-row">
                  <span class="ticket-label">Clase</span>
                  <span>{{ ticket()!.clase }}</span>
                </div>
              </mat-card-content>
            </mat-card>

            <!-- Registrar Equipaje -->
            <mat-card>
              <mat-card-header>
                <mat-icon mat-card-avatar>luggage</mat-icon>
                <mat-card-title>Registrar Equipaje</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <form [formGroup]="equipajeForm" (ngSubmit)="registrarEquipaje()">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Tipo</mat-label>
                    <mat-select formControlName="tipo">
                      <mat-option value="BODEGA">Bodega</mat-option>
                      <mat-option value="CABINA">Cabina</mat-option>
                      <mat-option value="ESPECIAL">Especial</mat-option>
                    </mat-select>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Peso (kg)</mat-label>
                    <input matInput type="number" formControlName="peso" min="0.1" max="50" step="0.1">
                    <mat-icon matSuffix>scale</mat-icon>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Descripción (opcional)</mat-label>
                    <input matInput formControlName="descripcion">
                  </mat-form-field>
                  <button mat-raised-button color="accent" type="submit"
                    [disabled]="equipajeForm.invalid || savingEquipaje()" class="w-full">
                    @if (savingEquipaje()) { <mat-spinner diameter="18"/> } @else { <mat-icon>add</mat-icon> Registrar }
                  </button>
                </form>
              </mat-card-content>
            </mat-card>
          }
        </div>

        <!-- Panel derecho: lista de equipaje -->
        @if (ticket()) {
          <mat-card class="right-panel">
            <mat-card-header>
              <mat-icon mat-card-avatar>inventory_2</mat-icon>
              <mat-card-title>Equipaje Registrado</mat-card-title>
              <mat-card-subtitle>{{ equipajes().length }} pieza(s) · {{ totalPeso() | number:'1.1-1' }} kg total</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              @if (loadingEquipaje()) {
                <div class="loading-center"><mat-spinner diameter="32"/></div>
              } @else if (equipajes().length === 0) {
                <div class="empty-state">
                  <mat-icon>luggage</mat-icon>
                  <span>Sin equipaje registrado</span>
                </div>
              } @else {
                <div class="equipaje-list">
                  @for (eq of equipajes(); track eq.idEquipaje) {
                    <div class="equipaje-item">
                      <div class="eq-icon">
                        <mat-icon>{{ tipoIcon(eq.tipo) }}</mat-icon>
                      </div>
                      <div class="eq-info">
                        <strong>{{ eq.tipo }}</strong>
                        <span class="eq-tag">{{ eq.etiqueta }}</span>
                      </div>
                      <div class="eq-peso">
                        <span class="peso-value">{{ eq.peso | number:'1.1-1' }}</span>
                        <span class="peso-unit">kg</span>
                      </div>
                    </div>
                  }
                </div>

                <mat-divider class="my-3"/>
                <div class="total-row">
                  <span>Peso total</span>
                  <strong>{{ totalPeso() | number:'1.1-1' }} kg</strong>
                </div>
              }
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .equipaje-layout { display: grid; grid-template-columns: 360px 1fr; gap: 24px; align-items: start; }
    .left-panel { display: flex; flex-direction: column; gap: 0; }
    .right-panel { }
    .ticket-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--border-color); }
    .ticket-label { font-size: 12px; color: var(--text-secondary); text-transform: uppercase; }
    .loading-center { display: flex; justify-content: center; padding: 32px; }
    .empty-state { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 32px; color: var(--text-secondary); }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .equipaje-list { display: flex; flex-direction: column; gap: 8px; }
    .equipaje-item { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 8px; background: var(--surface-variant, rgba(0,0,0,0.04)); }
    .eq-icon mat-icon { color: var(--primary); }
    .eq-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .eq-tag { font-size: 11px; color: var(--text-secondary); font-family: monospace; }
    .eq-desc { font-size: 12px; color: var(--text-secondary); }
    .eq-peso { text-align: right; }
    .peso-value { font-size: 20px; font-weight: 700; color: var(--primary); }
    .peso-unit { font-size: 12px; color: var(--text-secondary); margin-left: 2px; }
    .total-row { display: flex; justify-content: space-between; font-size: 15px; }
    .my-3 { margin: 12px 0; }
    .mb-4 { margin-bottom: 16px; }
    .w-full { width: 100%; }
    @media (max-width: 768px) {
      .equipaje-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class EquipajeComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);

  busquedaForm: FormGroup = this.fb.group({ numeroTicket: ['', Validators.required] });
  equipajeForm: FormGroup = this.fb.group({
    tipo: ['BODEGA', Validators.required],
    peso: [null, [Validators.required, Validators.min(0.1), Validators.max(50)]],
    descripcion: ['']
  });

  ticket = signal<Ticket | null>(null);
  equipajes = signal<Equipaje[]>([]);
  loadingTicket = signal(false);
  loadingEquipaje = signal(false);
  savingEquipaje = signal(false);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const ticket = params['ticket'];
      if (ticket) {
        this.busquedaForm.patchValue({ numeroTicket: ticket });
        this.buscarTicket();
      }
    });
  }

  buscarTicket(): void {
    this.loadingTicket.set(true);
    const numero = this.busquedaForm.value.numeroTicket;
    this.api.getTicketByNumero(numero).subscribe({
      next: t => {
        this.ticket.set(t);
        this.loadingTicket.set(false);
        this.cargarEquipaje(t.idTicket);
      },
      error: () => {
        this.snack.open('Ticket no encontrado', 'OK', { duration: 3000 });
        this.loadingTicket.set(false);
      }
    });
  }

  cargarEquipaje(idTicket: number): void {
    this.loadingEquipaje.set(true);
    this.api.getEquipajeByTicket(idTicket).subscribe({
      next: list => { this.equipajes.set(list); this.loadingEquipaje.set(false); },
      error: () => { this.loadingEquipaje.set(false); }
    });
  }

  registrarEquipaje(): void {
    if (!this.ticket() || this.equipajeForm.invalid) return;
    this.savingEquipaje.set(true);
    const data = { ...this.equipajeForm.value, idTicket: this.ticket()!.idTicket };
    this.api.registrarEquipaje(data).subscribe({
      next: eq => {
        this.equipajes.update(list => [...list, eq]);
        this.equipajeForm.reset({ tipo: 'BODEGA' });
        this.snack.open('Equipaje registrado', 'OK', { duration: 3000 });
        this.savingEquipaje.set(false);
      },
      error: (err) => {
        this.snack.open(err.error?.message || 'Error al registrar equipaje', 'OK', { duration: 4000 });
        this.savingEquipaje.set(false);
      }
    });
  }

  totalPeso(): number {
    return this.equipajes().reduce((sum, eq) => sum + eq.peso, 0);
  }

  tipoIcon(tipo: string): string {
    const map: Record<string, string> = {
      'BODEGA': 'luggage',
      'CABINA': 'backpack',
      'ESPECIAL': 'sports_soccer'
    };
    return map[tipo] ?? 'inventory_2';
  }
}
