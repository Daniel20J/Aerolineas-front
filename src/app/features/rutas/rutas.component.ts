import { Component, signal, inject, OnInit } from '@angular/core';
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
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DecimalPipe } from '@angular/common';
import { Aeropuerto, Ruta } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-rutas',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatProgressBarModule,
    MatTooltipModule, DecimalPipe
  ],
  template: `
    <div class="page-container">
      <div class="page-header mb-4">
        <div>
          <h2 class="page-title">Rutas</h2>
          <p class="page-subtitle">{{ rutas().length }} rutas registradas</p>
        </div>
        <button mat-raised-button color="primary" (click)="abrirFormulario()">
          <mat-icon>add</mat-icon> Nueva Ruta
        </button>
      </div>

      @if (mostrarFormulario()) {
        <mat-card class="mb-4">
          <mat-card-header>
            <mat-icon mat-card-avatar>{{ editando() ? 'edit' : 'add_road' }}</mat-icon>
            <mat-card-title>{{ editando() ? 'Editar Ruta' : 'Nueva Ruta' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="guardar()" class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>Aeropuerto Origen</mat-label>
                <mat-select formControlName="idAeropuertoOrigen">
                  @for (a of aeropuertos(); track a.idAeropuerto) {
                    <mat-option [value]="a.idAeropuerto">
                      {{ a.codigoIata }} — {{ a.ciudad }}, {{ a.pais }}
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('idAeropuertoOrigen')?.invalid && form.get('idAeropuertoOrigen')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Aeropuerto Destino</mat-label>
                <mat-select formControlName="idAeropuertoDestino">
                  @for (a of aeropuertos(); track a.idAeropuerto) {
                    <mat-option [value]="a.idAeropuerto">
                      {{ a.codigoIata }} — {{ a.ciudad }}, {{ a.pais }}
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('idAeropuertoDestino')?.invalid && form.get('idAeropuertoDestino')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Distancia (km)</mat-label>
                <input matInput type="number" formControlName="distanciaKm" min="1" step="1">
                <mat-icon matSuffix>straighten</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Duración estimada (min)</mat-label>
                <input matInput type="number" formControlName="duracionEstimada" min="1" step="1">
                <mat-icon matSuffix>schedule</mat-icon>
              </mat-form-field>

              <div class="form-actions col-span-full">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving()">
                  @if (saving()) { <mat-spinner diameter="18"/> } @else { {{ editando() ? 'Guardar cambios' : 'Crear Ruta' }} }
                </button>
                <button mat-stroked-button type="button" (click)="cancelar()">Cancelar</button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>
      }

      <mat-card>
        @if (loading()) { <mat-progress-bar mode="indeterminate"/> }
        <mat-card-content class="p-0">
          <table mat-table [dataSource]="rutas()" class="w-full">
            <ng-container matColumnDef="ruta">
              <th mat-header-cell *matHeaderCellDef>Ruta</th>
              <td mat-cell *matCellDef="let r">
                <div class="ruta-cell">
                  <span class="iata">{{ r.origenIata }}</span>
                  <mat-icon class="arrow-icon">arrow_forward</mat-icon>
                  <span class="iata">{{ r.destinoIata }}</span>
                </div>
                <small class="ciudades">{{ r.origenCiudad }} → {{ r.destinoCiudad }}</small>
              </td>
            </ng-container>
            <ng-container matColumnDef="distancia">
              <th mat-header-cell *matHeaderCellDef>Distancia</th>
              <td mat-cell *matCellDef="let r">{{ r.distanciaKm | number:'1.0-0' }} km</td>
            </ng-container>
            <ng-container matColumnDef="duracion">
              <th mat-header-cell *matHeaderCellDef>Duración</th>
              <td mat-cell *matCellDef="let r">{{ formatDuracion(r.duracionEstimada) }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let r">
                <span [class]="r.estado === 'A' ? 'badge badge-success' : 'badge badge-danger'">
                  {{ r.estado === 'A' ? 'Activa' : 'Inactiva' }}
                </span>
              </td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let r">
                <button mat-icon-button matTooltip="Editar" (click)="editar(r)">
                  <mat-icon>edit</mat-icon>
                </button>
                @if (r.estado === 'A') {
                  <button mat-icon-button color="warn" matTooltip="Desactivar" (click)="desactivar(r)">
                    <mat-icon>block</mat-icon>
                  </button>
                }
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="no-data" [attr.colspan]="columns.length">No hay rutas</td>
            </tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .page-subtitle { color: var(--text-secondary); margin: 4px 0 0; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; padding-top: 8px; }
    .col-span-full { grid-column: 1 / -1; }
    .form-actions { display: flex; gap: 8px; align-items: center; }
    .ruta-cell { display: flex; align-items: center; gap: 4px; }
    .iata { font-size: 16px; font-weight: 700; color: var(--primary); }
    .arrow-icon { font-size: 16px; width: 16px; height: 16px; color: var(--text-secondary); }
    .ciudades { color: var(--text-secondary); display: block; }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .mb-4 { margin-bottom: 16px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
  `]
})
export class RutasComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  columns = ['ruta', 'distancia', 'duracion', 'estado', 'acciones'];
  rutas = signal<Ruta[]>([]);
  aeropuertos = signal<Aeropuerto[]>([]);
  loading = signal(false);
  saving = signal(false);
  mostrarFormulario = signal(false);
  editando = signal<Ruta | null>(null);

  form: FormGroup = this.fb.group({
    idAeropuertoOrigen: [null, Validators.required],
    idAeropuertoDestino: [null, Validators.required],
    distanciaKm: [null],
    duracionEstimada: [null]
  });

  ngOnInit(): void {
    this.load();
    this.api.getAeropuertos('', 0, 200).subscribe(r => this.aeropuertos.set(r.content));
  }

  load(): void {
    this.loading.set(true);
    this.api.getRutasTodas().subscribe({
      next: list => { this.rutas.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  abrirFormulario(): void {
    this.editando.set(null);
    this.form.reset();
    this.mostrarFormulario.set(true);
  }

  editar(r: Ruta): void {
    this.editando.set(r);
    this.form.patchValue({
      idAeropuertoOrigen: r.idAeropuertoOrigen,
      idAeropuertoDestino: r.idAeropuertoDestino,
      distanciaKm: r.distanciaKm,
      duracionEstimada: r.duracionEstimada
    });
    this.mostrarFormulario.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelar(): void {
    this.mostrarFormulario.set(false);
    this.editando.set(null);
    this.form.reset();
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = this.form.value;
    const op = this.editando()
      ? this.api.updateRuta(this.editando()!.idRuta, data)
      : this.api.createRuta(data);
    op.subscribe({
      next: () => {
        this.snack.open(this.editando() ? 'Ruta actualizada' : 'Ruta creada', 'OK', { duration: 3000 });
        this.saving.set(false);
        this.cancelar();
        this.load();
      },
      error: err => {
        this.snack.open(err.error?.message || 'Error al guardar', 'OK', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }

  desactivar(r: Ruta): void {
    if (!confirm(`¿Desactivar la ruta ${r.origenIata} → ${r.destinoIata}?`)) return;
    this.api.deleteRuta(r.idRuta).subscribe({
      next: () => { this.snack.open('Ruta desactivada', 'OK', { duration: 3000 }); this.load(); },
      error: () => this.snack.open('Error al desactivar', 'OK', { duration: 3000 })
    });
  }

  formatDuracion(min: number): string {
    if (!min) return '-';
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }
}
