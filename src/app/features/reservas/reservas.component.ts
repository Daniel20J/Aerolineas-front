import { Component, OnInit, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { Pasajero, Reserva, Vuelo, Asiento, Ticket } from '../../core/models/api.model';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [
    ReactiveFormsModule, FormsModule,
    MatTableModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatPaginatorModule, MatProgressBarModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatTooltipModule, MatChipsModule, DatePipe, CurrencyPipe
  ],
  template: `
    <div class="page-container">
      <div class="page-header mb-4">
        <div>
          <h2 class="page-title">Reservas</h2>
          <p class="page-subtitle">{{ total() }} reservas registradas</p>
        </div>
        <button mat-raised-button color="primary" (click)="abrirFormulario()">
          <mat-icon>add</mat-icon> Nueva Reserva
        </button>
      </div>

      <!-- Filtros -->
      <mat-card class="mb-4">
        <mat-card-content>
          <div class="filters-row">
            <mat-form-field appearance="outline">
              <mat-label>Estado</mat-label>
              <mat-select [(ngModel)]="filterEstado">
                <mat-option value="">Todos</mat-option>
                @for (e of estados; track e) {
                  <mat-option [value]="e">{{ e }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="buscar()">
              <mat-icon>search</mat-icon> Filtrar
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Formulario nueva reserva -->
      @if (mostrarFormulario()) {
        <mat-card class="mb-4">
          <mat-card-header>
            <mat-card-title>Nueva Reserva</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="guardar()" class="form-grid">

              <!-- Búsqueda de pasajero por documento -->
              <div class="pasajero-search col-span-full">
                <mat-form-field appearance="outline" class="doc-field">
                  <mat-label>Documento del pasajero</mat-label>
                  <input matInput [(ngModel)]="docBusqueda" [ngModelOptions]="{standalone: true}"
                    placeholder="Ej: 79456123" (keyup.enter)="buscarPasajero()">
                </mat-form-field>
                <button mat-stroked-button type="button" (click)="buscarPasajero()" [disabled]="buscandoPasajero()">
                  @if (buscandoPasajero()) { <mat-spinner diameter="18"/> } @else { Buscar pasajero }
                </button>
                @if (pasajeroEncontrado()) {
                  <div class="pasajero-found">
                    <mat-icon color="primary">person_check</mat-icon>
                    <span><strong>{{ pasajeroEncontrado()!.nombres }} {{ pasajeroEncontrado()!.apellidos }}</strong>
                      — {{ pasajeroEncontrado()!.tipoDocumento }}: {{ pasajeroEncontrado()!.numeroDocumento }}</span>
                  </div>
                }
              </div>

              <mat-form-field appearance="outline">
                <mat-label>Vuelo</mat-label>
                <mat-select formControlName="idVuelo" (selectionChange)="onVueloSeleccionado($event.value)">
                  @for (v of vuelosDisponibles(); track v.idVuelo) {
                    <mat-option [value]="v.idVuelo">
                      {{ v.numeroVuelo }} &nbsp;·&nbsp; {{ v.origenIata }} → {{ v.destinoIata }}
                      &nbsp;·&nbsp; {{ v.fechaSalida | date:'dd/MM/yyyy HH:mm' }}
                      &nbsp;({{ v.capacidadDisponible }} disp.)
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('idVuelo')?.invalid && form.get('idVuelo')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Asiento</mat-label>
                <mat-select formControlName="idAsiento" (selectionChange)="onAsientoSeleccionado($event.value)"
                  [disabled]="!form.get('idVuelo')?.value || cargandoAsientos()">
                  @if (cargandoAsientos()) {
                    <mat-option disabled>Cargando asientos...</mat-option>
                  }
                  @for (a of asientosDisponibles(); track a.idAsiento) {
                    <mat-option [value]="a.idAsiento">
                      {{ a.codigoAsiento }} &nbsp;·&nbsp; {{ a.clase }}
                    </mat-option>
                  }
                  @if (!cargandoAsientos() && asientosDisponibles().length === 0 && form.get('idVuelo')?.value) {
                    <mat-option disabled>Sin asientos disponibles</mat-option>
                  }
                </mat-select>
                @if (form.get('idAsiento')?.invalid && form.get('idAsiento')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Clase</mat-label>
                <mat-select formControlName="clase">
                  <mat-option value="ECONOMICA">Económica</mat-option>
                  <mat-option value="PRIMERA">Primera clase</mat-option>
                  <mat-option value="EJECUTIVA">Ejecutiva</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Total (USD)</mat-label>
                <input matInput type="number" formControlName="total" placeholder="250.00" step="0.01">
                @if (form.get('total')?.invalid && form.get('total')?.touched) {
                  <mat-error>Debe ser mayor a 0</mat-error>
                }
              </mat-form-field>

              <div class="form-actions col-span-full">
                <button mat-raised-button color="primary" type="submit"
                  [disabled]="form.invalid || saving() || !pasajeroEncontrado()">
                  @if (saving()) { <mat-spinner diameter="18"/> } @else { Crear Reserva }
                </button>
                <button mat-stroked-button type="button" (click)="cancelarFormulario()">Cancelar</button>
                @if (!pasajeroEncontrado()) {
                  <span class="hint-text">Busca un pasajero por documento para continuar</span>
                }
              </div>
            </form>
          </mat-card-content>
        </mat-card>
      }

      <!-- Tabla -->
      <mat-card>
        @if (loading()) { <mat-progress-bar mode="indeterminate"/> }
        <mat-card-content class="p-0">
          <table mat-table [dataSource]="reservas()" multiTemplateDataRows class="w-full">

            <ng-container matColumnDef="expand">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let r">
                <button mat-icon-button (click)="toggleExpand(r, $event)"
                  [matTooltip]="expandedId() === r.idReserva ? 'Ocultar detalle' : 'Ver tickets'">
                  <mat-icon>{{ expandedId() === r.idReserva ? 'expand_less' : 'expand_more' }}</mat-icon>
                </button>
              </td>
            </ng-container>

            <ng-container matColumnDef="codigo">
              <th mat-header-cell *matHeaderCellDef>Código</th>
              <td mat-cell *matCellDef="let r"><strong>{{ r.codigoReserva }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="pasajero">
              <th mat-header-cell *matHeaderCellDef>Pasajero</th>
              <td mat-cell *matCellDef="let r">
                {{ r.nombrePasajero }}<br><small>{{ r.documentoPasajero }}</small>
              </td>
            </ng-container>
            <ng-container matColumnDef="vuelo">
              <th mat-header-cell *matHeaderCellDef>Vuelo</th>
              <td mat-cell *matCellDef="let r">
                <strong>{{ r.numeroVuelo }}</strong>
                <span class="route-tag">{{ r.origenIata }} → {{ r.destinoIata }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="fechaSalida">
              <th mat-header-cell *matHeaderCellDef>Salida</th>
              <td mat-cell *matCellDef="let r">{{ r.fechaSalida | date:'dd/MM/yy HH:mm' }}</td>
            </ng-container>
            <ng-container matColumnDef="total">
              <th mat-header-cell *matHeaderCellDef>Total</th>
              <td mat-cell *matCellDef="let r"><strong>{{ r.total | currency:'USD' }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let r">
                <span [class]="'badge ' + badgeClass(r.estado)">{{ r.estado }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let r">
                @if (r.estado !== 'CANCELADA') {
                  <button mat-icon-button color="warn" matTooltip="Cancelar reserva" (click)="cancelar(r)">
                    <mat-icon>cancel</mat-icon>
                  </button>
                }
              </td>
            </ng-container>

            <!-- Fila expandida con tickets -->
            <ng-container matColumnDef="expandedDetail">
              <td mat-cell *matCellDef="let r" [attr.colspan]="columns.length" class="expanded-cell">
                @if (expandedId() === r.idReserva) {
                  <div class="expanded-detail">
                    <div class="detail-header">
                      <span class="detail-title">Tickets de la reserva {{ r.codigoReserva }}</span>
                      <button mat-stroked-button color="primary" (click)="irAPagos(r)">
                        <mat-icon>payment</mat-icon> Gestionar Pagos
                      </button>
                    </div>
                    @if (ticketsLoading().has(r.idReserva)) {
                      <div class="tickets-loading">
                        <mat-spinner diameter="24"/>
                        <span>Cargando tickets...</span>
                      </div>
                    } @else if ((ticketsMap()[r.idReserva] ?? []).length === 0) {
                      <div class="tickets-empty">Sin tickets generados para esta reserva</div>
                    } @else {
                      <div class="tickets-grid">
                        @for (t of ticketsMap()[r.idReserva]; track t.idTicket) {
                          <div class="ticket-card">
                            <div class="ticket-num">
                              <mat-icon>confirmation_number</mat-icon>
                              <strong>{{ t.numeroTicket }}</strong>
                            </div>
                            <div class="ticket-meta">
                              <span>Asiento: <strong>{{ t.codigoAsiento }}</strong></span>
                              <span>Clase: {{ t.clase }}</span>
                              <span [class]="'badge badge-sm ' + ticketBadge(t.estado)">{{ t.estado }}</span>
                            </div>
                            <div class="ticket-actions">
                              <button mat-stroked-button (click)="irACheckin(t)" matTooltip="Ir a Check-In">
                                <mat-icon>how_to_reg</mat-icon> Check-In
                              </button>
                              <button mat-stroked-button (click)="irAEquipaje(t)" matTooltip="Ir a Equipaje">
                                <mat-icon>luggage</mat-icon> Equipaje
                              </button>
                            </div>
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;" class="expandable-row"></tr>
            <tr mat-row *matRowDef="let row; columns: ['expandedDetail']; when: isExpansionRow" class="detail-row"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="no-data" [attr.colspan]="columns.length">No hay reservas</td>
            </tr>
          </table>
          <mat-paginator [length]="total()" [pageSize]="pageSize" [pageSizeOptions]="[10, 20, 50]"
            (page)="onPage($event)" showFirstLastButtons/>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .page-subtitle { color: var(--text-secondary); margin: 4px 0 0; }
    .filters-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; padding-top: 8px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; padding-top: 8px; }
    .col-span-full { grid-column: 1 / -1; }
    .pasajero-search { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .doc-field { min-width: 220px; }
    .pasajero-found {
      display: flex; align-items: center; gap: 8px;
      background: #e8f5e9; color: #1b5e20;
      padding: 8px 12px; border-radius: 8px; font-size: 13px;
    }
    .form-actions { display: flex; gap: 8px; align-items: center; }
    .hint-text { font-size: 12px; color: #999; }
    .route-tag {
      display: inline-block; margin-left: 6px; font-size: 11px;
      background: #e3f2fd; color: #01579b; padding: 1px 6px; border-radius: 4px;
    }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .mb-4 { margin-bottom: 16px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
    .expandable-row { cursor: pointer; }
    .detail-row td { padding: 0 !important; border-bottom: none; }
    .expanded-cell { padding: 0 !important; }
    .expanded-detail {
      padding: 16px 24px 20px;
      background: var(--surface-variant, #f5f5f5);
      border-bottom: 2px solid var(--primary, #1976d2);
    }
    .detail-header {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 12px;
    }
    .detail-title { font-weight: 600; font-size: 14px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; }
    .tickets-loading { display: flex; align-items: center; gap: 10px; padding: 12px 0; color: var(--text-secondary); }
    .tickets-empty { padding: 12px; color: var(--text-secondary); font-style: italic; }
    .tickets-grid { display: flex; flex-wrap: wrap; gap: 12px; }
    .ticket-card {
      background: white; border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 8px; padding: 12px 16px; min-width: 280px; flex: 1;
      display: flex; flex-direction: column; gap: 8px;
    }
    .ticket-num { display: flex; align-items: center; gap: 6px; }
    .ticket-num mat-icon { color: var(--primary); font-size: 18px; width: 18px; height: 18px; }
    .ticket-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 13px; align-items: center; }
    .ticket-actions { display: flex; gap: 8px; margin-top: 4px; }
    .badge-sm { font-size: 10px; padding: 2px 6px; }
  `]
})
export class ReservasComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  columns = ['expand', 'codigo', 'pasajero', 'vuelo', 'fechaSalida', 'total', 'estado', 'acciones'];
  reservas = signal<Reserva[]>([]);
  vuelosDisponibles = signal<Vuelo[]>([]);
  asientosDisponibles = signal<Asiento[]>([]);
  total = signal(0);
  loading = signal(false);
  saving = signal(false);
  buscandoPasajero = signal(false);
  cargandoAsientos = signal(false);
  mostrarFormulario = signal(false);
  pasajeroEncontrado = signal<Pasajero | null>(null);
  expandedId = signal<number | null>(null);
  ticketsMap = signal<Record<number, Ticket[]>>({});
  ticketsLoading = signal<Set<number>>(new Set());
  isExpansionRow = (_i: number, _row: Reserva) => true;

  page = 0;
  pageSize = 20;
  filterEstado = '';
  docBusqueda = '';
  estados = ['PENDIENTE', 'CONFIRMADA', 'CANCELADA'];

  form: FormGroup = this.fb.group({
    idPasajero: [null, Validators.required],
    idVuelo:    [null, Validators.required],
    idAsiento:  [null, Validators.required],
    clase:      ['ECONOMICA'],
    total:      [null, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit(): void {
    this.load();
    this.api.getVuelos({ size: 100 }).subscribe(r => this.vuelosDisponibles.set(r.content));
  }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string | number> = { page: this.page, size: this.pageSize };
    if (this.filterEstado) params['estado'] = this.filterEstado;
    this.api.getReservas(params).subscribe({
      next: r => { this.reservas.set(r.content); this.total.set(r.totalElements); },
      complete: () => this.loading.set(false)
    });
  }

  buscar(): void { this.page = 0; this.load(); }
  onPage(e: PageEvent): void { this.page = e.pageIndex; this.pageSize = e.pageSize; this.load(); }

  abrirFormulario(): void {
    this.form.reset({ clase: 'ECONOMICA' });
    this.pasajeroEncontrado.set(null);
    this.asientosDisponibles.set([]);
    this.docBusqueda = '';
    this.mostrarFormulario.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarFormulario(): void {
    this.mostrarFormulario.set(false);
    this.pasajeroEncontrado.set(null);
    this.asientosDisponibles.set([]);
    this.docBusqueda = '';
    this.form.reset({ clase: 'ECONOMICA' });
  }

  onVueloSeleccionado(vueloId: number): void {
    this.form.patchValue({ idAsiento: null });
    this.asientosDisponibles.set([]);
    if (!vueloId) return;
    this.cargandoAsientos.set(true);
    this.api.getAsientosDisponibles(vueloId).subscribe({
      next: asientos => { this.asientosDisponibles.set(asientos); this.cargandoAsientos.set(false); },
      error: () => this.cargandoAsientos.set(false)
    });
  }

  onAsientoSeleccionado(asientoId: number): void {
    const asiento = this.asientosDisponibles().find(a => a.idAsiento === asientoId);
    if (asiento) this.form.patchValue({ clase: asiento.clase });
  }

  buscarPasajero(): void {
    if (!this.docBusqueda.trim()) return;
    this.buscandoPasajero.set(true);
    this.pasajeroEncontrado.set(null);
    this.api.getPasajeroByDocumento(this.docBusqueda.trim()).subscribe({
      next: p => {
        this.pasajeroEncontrado.set(p);
        this.form.patchValue({ idPasajero: p.idPasajero });
        this.buscandoPasajero.set(false);
      },
      error: () => {
        this.snack.open('Pasajero no encontrado con ese documento', 'OK', { duration: 3000 });
        this.buscandoPasajero.set(false);
      }
    });
  }

  guardar(): void {
    if (this.form.invalid || !this.pasajeroEncontrado()) return;
    this.saving.set(true);
    this.api.createReserva(this.form.value).subscribe({
      next: (r: Reserva) => {
        this.snack.open(`Reserva ${r.codigoReserva} creada correctamente`, 'OK', { duration: 4000 });
        this.saving.set(false);
        this.cancelarFormulario();
        this.load();
      },
      error: err => {
        this.snack.open(err.error?.message || 'Error al crear la reserva', 'OK', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }

  cancelar(r: Reserva): void {
    if (!confirm(`¿Cancelar reserva ${r.codigoReserva}?`)) return;
    this.api.cancelarReserva(r.idReserva).subscribe({
      next: () => { this.snack.open('Reserva cancelada', 'OK', { duration: 3000 }); this.load(); },
      error: () => this.snack.open('Error al cancelar', 'OK', { duration: 3000 })
    });
  }

  badgeClass(estado: string): string {
    return estado === 'CONFIRMADA' ? 'badge-success'
         : estado === 'CANCELADA'  ? 'badge-danger'
         : 'badge-warning';
  }

  ticketBadge(estado: string): string {
    const map: Record<string, string> = {
      'ACTIVO': 'badge-success', 'CHECKIN_REALIZADO': 'badge-info',
      'EMBARCADO': 'badge-success', 'CANCELADO': 'badge-danger'
    };
    return map[estado] ?? 'badge-warning';
  }

  toggleExpand(r: Reserva, event: Event): void {
    event.stopPropagation();
    const current = this.expandedId();
    if (current === r.idReserva) {
      this.expandedId.set(null);
      return;
    }
    this.expandedId.set(r.idReserva);
    if (this.ticketsMap()[r.idReserva]) return;
    const loading = new Set(this.ticketsLoading());
    loading.add(r.idReserva);
    this.ticketsLoading.set(loading);
    this.api.getTicketsByReserva(r.idReserva).subscribe({
      next: page => {
        this.ticketsMap.update(m => ({ ...m, [r.idReserva]: page.content }));
        const s = new Set(this.ticketsLoading());
        s.delete(r.idReserva);
        this.ticketsLoading.set(s);
      },
      error: () => {
        const s = new Set(this.ticketsLoading());
        s.delete(r.idReserva);
        this.ticketsLoading.set(s);
      }
    });
  }

  irAPagos(r: Reserva): void {
    this.router.navigate(['/pagos'], { queryParams: { codigo: r.codigoReserva } });
  }

  irACheckin(t: Ticket): void {
    this.router.navigate(['/checkin'], { queryParams: { ticket: t.numeroTicket } });
  }

  irAEquipaje(t: Ticket): void {
    this.router.navigate(['/equipaje'], { queryParams: { ticket: t.numeroTicket } });
  }
}
