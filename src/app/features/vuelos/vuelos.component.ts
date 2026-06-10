import { Component, OnInit, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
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
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Vuelo, Ruta, Avion } from '../../core/models/api.model';

@Component({
  selector: 'app-vuelos',
  standalone: true,
  imports: [
    ReactiveFormsModule, FormsModule,
    MatTableModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatPaginatorModule, MatProgressBarModule, MatProgressSpinnerModule,
    MatSnackBarModule, MatTooltipModule, DatePipe
  ],
  template: `
    <div class="page-container">
      <div class="page-header mb-4">
        <div>
          <h2 class="page-title">Gestión de Vuelos</h2>
          <p class="page-subtitle">{{ total() }} vuelos registrados</p>
        </div>
        @if (auth.isAdmin()) {
          <button mat-raised-button color="primary" (click)="abrirFormulario()">
            <mat-icon>add</mat-icon> Nuevo Vuelo
          </button>
        }
      </div>

      <!-- Filtros -->
      <mat-card class="mb-4">
        <mat-card-content>
          <div class="filters-row">
            <mat-form-field appearance="outline">
              <mat-label>Origen (IATA)</mat-label>
              <input matInput [(ngModel)]="filterOrigen" placeholder="BOG">
              <mat-icon matSuffix>flight_takeoff</mat-icon>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Destino (IATA)</mat-label>
              <input matInput [(ngModel)]="filterDestino" placeholder="MDE">
              <mat-icon matSuffix>flight_land</mat-icon>
            </mat-form-field>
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
              <mat-icon>search</mat-icon> Buscar
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Formulario inline -->
      @if (mostrarFormulario()) {
        <mat-card class="mb-4">
          <mat-card-header>
            <mat-card-title>{{ editando() ? 'Editar' : 'Nuevo' }} Vuelo</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="guardar()" class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>N° de vuelo</mat-label>
                <input matInput formControlName="numeroVuelo" placeholder="AV101">
                @if (form.get('numeroVuelo')?.invalid && form.get('numeroVuelo')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Ruta</mat-label>
                <mat-select formControlName="idRuta">
                  @for (r of rutas(); track r.idRuta) {
                    <mat-option [value]="r.idRuta">
                      {{ r.origenIata }} → {{ r.destinoIata }} &nbsp;·&nbsp; {{ r.origenCiudad }} – {{ r.destinoCiudad }}
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('idRuta')?.invalid && form.get('idRuta')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Avión</mat-label>
                <mat-select formControlName="idAvion">
                  @for (a of aviones(); track a.idAvion) {
                    <mat-option [value]="a.idAvion">
                      {{ a.matricula }} &nbsp;·&nbsp; {{ a.fabricante }} {{ a.modelo }}
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('idAvion')?.invalid && form.get('idAvion')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fecha de salida</mat-label>
                <input matInput type="datetime-local" formControlName="fechaSalida">
                @if (form.get('fechaSalida')?.invalid && form.get('fechaSalida')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fecha de llegada</mat-label>
                <input matInput type="datetime-local" formControlName="fechaLlegada">
                @if (form.get('fechaLlegada')?.invalid && form.get('fechaLlegada')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Puerta de embarque</mat-label>
                <input matInput formControlName="puertaEmbarque" placeholder="A12">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Terminal</mat-label>
                <input matInput formControlName="terminal" placeholder="T1">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Estado</mat-label>
                <mat-select formControlName="estadoVuelo">
                  @for (e of estados; track e) {
                    <mat-option [value]="e">{{ e }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Capacidad disponible</mat-label>
                <input matInput type="number" formControlName="capacidadDisponible" placeholder="162">
              </mat-form-field>

              <div class="form-actions col-span-full">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving()">
                  @if (saving()) { <mat-spinner diameter="18"/> } @else { Guardar }
                </button>
                <button mat-stroked-button type="button" (click)="cancelarFormulario()">Cancelar</button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>
      }

      <!-- Formulario cambiar estado -->
      @if (cambiandoEstado()) {
        <mat-card class="mb-4 estado-card">
          <mat-card-header>
            <mat-card-title>Cambiar estado — Vuelo {{ cambiandoEstado()!.numeroVuelo }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="estado-row">
              <mat-form-field appearance="outline">
                <mat-label>Nuevo estado</mat-label>
                <mat-select [(ngModel)]="nuevoEstado">
                  @for (e of estados; track e) {
                    <mat-option [value]="e">{{ e }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" class="observacion-field">
                <mat-label>Observación (opcional)</mat-label>
                <input matInput [(ngModel)]="observacion" placeholder="Motivo del cambio">
              </mat-form-field>
              <button mat-raised-button color="accent" (click)="confirmarEstado()" [disabled]="saving()">
                @if (saving()) { <mat-spinner diameter="18"/> } @else { Confirmar }
              </button>
              <button mat-stroked-button (click)="cambiandoEstado.set(null)">Cancelar</button>
            </div>
          </mat-card-content>
        </mat-card>
      }

      <!-- Tabla -->
      <mat-card>
        @if (loading()) { <mat-progress-bar mode="indeterminate"/> }
        <mat-card-content class="p-0">
          <table mat-table [dataSource]="vuelos()" class="w-full">
            <ng-container matColumnDef="numeroVuelo">
              <th mat-header-cell *matHeaderCellDef>N° Vuelo</th>
              <td mat-cell *matCellDef="let v"><strong>{{ v.numeroVuelo }}</strong></td>
            </ng-container>

            <ng-container matColumnDef="ruta">
              <th mat-header-cell *matHeaderCellDef>Ruta</th>
              <td mat-cell *matCellDef="let v">
                <div class="route-cell">
                  <span class="iata">{{ v.origenIata }}</span>
                  <mat-icon class="route-arrow">arrow_forward</mat-icon>
                  <span class="iata">{{ v.destinoIata }}</span>
                </div>
                <small>{{ v.origenCiudad }} → {{ v.destinoCiudad }}</small>
              </td>
            </ng-container>

            <ng-container matColumnDef="fechaSalida">
              <th mat-header-cell *matHeaderCellDef>Salida</th>
              <td mat-cell *matCellDef="let v">{{ v.fechaSalida | date:'dd/MM/yyyy HH:mm' }}</td>
            </ng-container>

            <ng-container matColumnDef="avion">
              <th mat-header-cell *matHeaderCellDef>Aeronave</th>
              <td mat-cell *matCellDef="let v">
                {{ v.matriculaAvion }}<br><small>{{ v.modeloAvion }}</small>
              </td>
            </ng-container>

            <ng-container matColumnDef="capacidad">
              <th mat-header-cell *matHeaderCellDef>Disponibles</th>
              <td mat-cell *matCellDef="let v">
                <span [class.text-danger]="v.capacidadDisponible < 10">{{ v.capacidadDisponible }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let v">
                <span [class]="'badge ' + badgeClass(v.estadoVuelo)">{{ v.estadoVuelo }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="puerta">
              <th mat-header-cell *matHeaderCellDef>Puerta</th>
              <td mat-cell *matCellDef="let v">{{ v.puertaEmbarque ?? '-' }}</td>
            </ng-container>

            @if (auth.isAdmin()) {
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let v">
                  <button mat-icon-button matTooltip="Editar" (click)="editar(v)">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button matTooltip="Cambiar estado" color="accent" (click)="abrirCambioEstado(v)">
                    <mat-icon>swap_horiz</mat-icon>
                  </button>
                </td>
              </ng-container>
            }

            <tr mat-header-row *matHeaderRowDef="displayedColumns()"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns();"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="no-data" [attr.colspan]="displayedColumns().length">
                <mat-icon>flight_off</mat-icon>
                <p>No se encontraron vuelos</p>
              </td>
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
    .filters-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
    .filters-row mat-form-field { flex: 1; min-width: 140px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; padding-top: 8px; }
    .col-span-full { grid-column: 1 / -1; display: flex; gap: 8px; align-items: center; }
    .estado-card { border-left: 4px solid #7b1fa2; }
    .estado-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding-top: 8px; }
    .observacion-field { flex: 1; min-width: 200px; }
    .route-cell { display: flex; align-items: center; gap: 4px; }
    .iata { font-weight: 700; font-size: 15px; color: var(--primary); }
    .route-arrow { font-size: 16px; color: #999; }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .no-data mat-icon { font-size: 40px; display: block; margin: 0 auto 8px; }
    .text-danger { color: #c62828; font-weight: 600; }
    .mb-4 { margin-bottom: 16px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
  `]
})
export class VuelosComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  vuelos = signal<Vuelo[]>([]);
  rutas = signal<Ruta[]>([]);
  aviones = signal<Avion[]>([]);
  total = signal(0);
  loading = signal(false);
  saving = signal(false);
  mostrarFormulario = signal(false);
  editando = signal<Vuelo | null>(null);
  cambiandoEstado = signal<Vuelo | null>(null);

  page = 0;
  pageSize = 20;
  filterOrigen = '';
  filterDestino = '';
  filterEstado = '';
  nuevoEstado = '';
  observacion = '';

  estados = ['PROGRAMADO', 'RETRASADO', 'EMBARCANDO', 'EN_VUELO', 'ATERRIZADO', 'CANCELADO'];

  form: FormGroup = this.fb.group({
    numeroVuelo:          ['', Validators.required],
    idRuta:               [null, Validators.required],
    idAvion:              [null, Validators.required],
    fechaSalida:          ['', Validators.required],
    fechaLlegada:         ['', Validators.required],
    puertaEmbarque:       [''],
    terminal:             [''],
    estadoVuelo:          ['PROGRAMADO'],
    capacidadDisponible:  [null, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.load();
    this.api.getRutas().subscribe(r => this.rutas.set(r));
    this.api.getAviones().subscribe(a => this.aviones.set(a));
  }

  displayedColumns(): string[] {
    const cols = ['numeroVuelo', 'ruta', 'fechaSalida', 'avion', 'capacidad', 'estado', 'puerta'];
    if (this.auth.isAdmin()) cols.push('acciones');
    return cols;
  }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string | number> = { page: this.page, size: this.pageSize };
    if (this.filterOrigen) params['origen'] = this.filterOrigen;
    if (this.filterDestino) params['destino'] = this.filterDestino;
    if (this.filterEstado) params['estado'] = this.filterEstado;
    this.api.getVuelos(params).subscribe({
      next: r => { this.vuelos.set(r.content); this.total.set(r.totalElements); },
      complete: () => this.loading.set(false)
    });
  }

  buscar(): void { this.page = 0; this.load(); }
  onPage(e: PageEvent): void { this.page = e.pageIndex; this.pageSize = e.pageSize; this.load(); }

  abrirFormulario(): void {
    this.editando.set(null);
    this.cambiandoEstado.set(null);
    this.form.reset({ estadoVuelo: 'PROGRAMADO' });
    this.mostrarFormulario.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  editar(v: Vuelo): void {
    this.editando.set(v);
    this.cambiandoEstado.set(null);
    this.form.patchValue({
      ...v,
      fechaSalida:  v.fechaSalida?.substring(0, 16),
      fechaLlegada: v.fechaLlegada?.substring(0, 16)
    });
    this.mostrarFormulario.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarFormulario(): void {
    this.mostrarFormulario.set(false);
    this.editando.set(null);
    this.form.reset({ estadoVuelo: 'PROGRAMADO' });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = this.form.value;
    const req = this.editando()
      ? this.api.updateVuelo(this.editando()!.idVuelo, data)
      : this.api.createVuelo(data);
    req.subscribe({
      next: () => {
        this.snack.open('Vuelo guardado correctamente', 'OK', { duration: 3000 });
        this.saving.set(false);
        this.cancelarFormulario();
        this.load();
      },
      error: err => {
        this.snack.open(err.error?.message || 'Error al guardar', 'OK', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }

  abrirCambioEstado(v: Vuelo): void {
    this.cambiandoEstado.set(v);
    this.nuevoEstado = v.estadoVuelo;
    this.observacion = '';
    this.mostrarFormulario.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  confirmarEstado(): void {
    const v = this.cambiandoEstado();
    if (!v || !this.nuevoEstado) return;
    this.saving.set(true);
    this.api.cambiarEstadoVuelo(v.idVuelo, this.nuevoEstado, this.observacion).subscribe({
      next: () => {
        this.snack.open('Estado actualizado', 'OK', { duration: 3000 });
        this.saving.set(false);
        this.cambiandoEstado.set(null);
        this.load();
      },
      error: err => {
        this.snack.open(err.error?.message || 'Error al cambiar estado', 'OK', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }

  badgeClass(estado: string): string {
    const map: Record<string, string> = {
      'PROGRAMADO': 'badge-info', 'RETRASADO': 'badge-warning',
      'EN_VUELO': 'badge-success', 'ATERRIZADO': 'badge-gray',
      'CANCELADO': 'badge-danger', 'EMBARCANDO': 'badge-success'
    };
    return map[estado] ?? 'badge-gray';
  }
}
