import { Component, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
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
import { Asiento, Avion } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-asientos',
  standalone: true,
  imports: [
    ReactiveFormsModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatProgressBarModule, MatTooltipModule
  ],
  template: `
    <div class="page-container">
      <h2 class="page-title mb-4">Gestión de Asientos</h2>

      <div class="asientos-layout">
        <!-- Panel izquierdo -->
        <div class="left-panel">
          <!-- Seleccionar avión -->
          <mat-card class="mb-4">
            <mat-card-header>
              <mat-icon mat-card-avatar>airplanemode_active</mat-icon>
              <mat-card-title>Seleccionar Avión</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Avión</mat-label>
                <mat-select [(ngModel)]="avionSeleccionado" (ngModelChange)="onAvionChange($event)">
                  @for (a of aviones(); track a.idAvion) {
                    <mat-option [value]="a.idAvion">
                      {{ a.matricula }} — {{ a.fabricante }} {{ a.modelo }}
                    </mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </mat-card-content>
          </mat-card>

          <!-- Formulario asiento -->
          @if (avionSeleccionado) {
            <mat-card>
              <mat-card-header>
                <mat-icon mat-card-avatar>{{ editando() ? 'edit' : 'event_seat' }}</mat-icon>
                <mat-card-title>{{ editando() ? 'Editar Asiento' : 'Agregar Asiento' }}</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <form [formGroup]="form" (ngSubmit)="guardar()">
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Código de asiento</mat-label>
                    <input matInput formControlName="codigoAsiento" placeholder="Ej: 12A" style="text-transform:uppercase">
                    @if (form.get('codigoAsiento')?.invalid && form.get('codigoAsiento')?.touched) {
                      <mat-error>Requerido</mat-error>
                    }
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Clase</mat-label>
                    <mat-select formControlName="clase">
                      <mat-option value="ECONOMICA">Económica</mat-option>
                      <mat-option value="EJECUTIVA">Ejecutiva</mat-option>
                      <mat-option value="PRIMERA">Primera Clase</mat-option>
                    </mat-select>
                    @if (form.get('clase')?.invalid && form.get('clase')?.touched) {
                      <mat-error>Requerido</mat-error>
                    }
                  </mat-form-field>
                  <div class="btn-group">
                    <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving()" class="w-full">
                      @if (saving()) { <mat-spinner diameter="18"/> } @else { {{ editando() ? 'Guardar' : 'Agregar' }} }
                    </button>
                    @if (editando()) {
                      <button mat-stroked-button type="button" (click)="cancelarEdicion()" class="w-full mt-2">
                        Cancelar
                      </button>
                    }
                  </div>
                </form>
              </mat-card-content>
            </mat-card>
          }
        </div>

        <!-- Panel derecho: lista de asientos -->
        @if (avionSeleccionado) {
          <mat-card>
            <mat-card-header>
              <mat-icon mat-card-avatar>event_seat</mat-icon>
              <mat-card-title>Asientos del avión</mat-card-title>
              <mat-card-subtitle>{{ asientos().length }} asiento(s) registrado(s)</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content class="p-0">
              @if (loadingAsientos()) { <mat-progress-bar mode="indeterminate"/> }
              <table mat-table [dataSource]="asientos()" class="w-full">
                <ng-container matColumnDef="codigo">
                  <th mat-header-cell *matHeaderCellDef>Código</th>
                  <td mat-cell *matCellDef="let a"><strong>{{ a.codigoAsiento }}</strong></td>
                </ng-container>
                <ng-container matColumnDef="clase">
                  <th mat-header-cell *matHeaderCellDef>Clase</th>
                  <td mat-cell *matCellDef="let a">
                    <span [class]="claseBadge(a.clase)">{{ a.clase }}</span>
                  </td>
                </ng-container>
                <ng-container matColumnDef="estado">
                  <th mat-header-cell *matHeaderCellDef>Estado</th>
                  <td mat-cell *matCellDef="let a">
                    <span [class]="a.estado === 'DISPONIBLE' ? 'badge badge-success' : 'badge badge-warning'">
                      {{ a.estado }}
                    </span>
                  </td>
                </ng-container>
                <ng-container matColumnDef="acciones">
                  <th mat-header-cell *matHeaderCellDef></th>
                  <td mat-cell *matCellDef="let a">
                    <button mat-icon-button matTooltip="Editar" (click)="editar(a)">
                      <mat-icon>edit</mat-icon>
                    </button>
                    @if (a.estado === 'DISPONIBLE') {
                      <button mat-icon-button color="warn" matTooltip="Eliminar" (click)="eliminar(a)">
                        <mat-icon>delete</mat-icon>
                      </button>
                    }
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="columns"></tr>
                <tr mat-row *matRowDef="let row; columns: columns;"></tr>
                <tr class="mat-row" *matNoDataRow>
                  <td class="no-data" [attr.colspan]="columns.length">Sin asientos registrados</td>
                </tr>
              </table>
            </mat-card-content>
          </mat-card>
        } @else {
          <div class="select-hint">
            <mat-icon>airplanemode_inactive</mat-icon>
            <p>Selecciona un avión para ver y gestionar sus asientos</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .asientos-layout { display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: start; }
    .left-panel { display: flex; flex-direction: column; }
    .btn-group { display: flex; flex-direction: column; }
    .select-hint {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 60px; color: var(--text-secondary); text-align: center;
    }
    .select-hint mat-icon { font-size: 64px; width: 64px; height: 64px; margin-bottom: 12px; }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .mb-4 { margin-bottom: 16px; }
    .mt-2 { margin-top: 8px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
    @media (max-width: 768px) {
      .asientos-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class AsientosComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  columns = ['codigo', 'clase', 'estado', 'acciones'];
  aviones = signal<Avion[]>([]);
  asientos = signal<Asiento[]>([]);
  loading = signal(false);
  loadingAsientos = signal(false);
  saving = signal(false);
  editando = signal<Asiento | null>(null);
  avionSeleccionado: number | null = null;

  form: FormGroup = this.fb.group({
    codigoAsiento: ['', Validators.required],
    clase: ['ECONOMICA', Validators.required]
  });

  ngOnInit(): void {
    this.api.getAvionesTodos().subscribe(list => this.aviones.set(list));
  }

  onAvionChange(idAvion: number): void {
    if (!idAvion) return;
    this.cancelarEdicion();
    this.loadingAsientos.set(true);
    this.api.getAsientosByAvion(idAvion).subscribe({
      next: list => { this.asientos.set(list); this.loadingAsientos.set(false); },
      error: () => this.loadingAsientos.set(false)
    });
  }

  editar(a: Asiento): void {
    this.editando.set(a);
    this.form.patchValue({ codigoAsiento: a.codigoAsiento, clase: a.clase });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.editando.set(null);
    this.form.reset({ clase: 'ECONOMICA' });
  }

  guardar(): void {
    if (this.form.invalid || !this.avionSeleccionado) return;
    this.saving.set(true);
    const data = { ...this.form.value, idAvion: this.avionSeleccionado };
    const op = this.editando()
      ? this.api.updateAsiento(this.editando()!.idAsiento, data)
      : this.api.createAsiento(data);
    op.subscribe({
      next: () => {
        this.snack.open(this.editando() ? 'Asiento actualizado' : 'Asiento agregado', 'OK', { duration: 3000 });
        this.saving.set(false);
        this.cancelarEdicion();
        this.onAvionChange(this.avionSeleccionado!);
      },
      error: err => {
        this.snack.open(err.error?.message || 'Error al guardar', 'OK', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }

  eliminar(a: Asiento): void {
    if (!confirm(`¿Eliminar el asiento ${a.codigoAsiento}?`)) return;
    this.api.deleteAsiento(a.idAsiento).subscribe({
      next: () => {
        this.snack.open('Asiento eliminado', 'OK', { duration: 3000 });
        this.onAvionChange(this.avionSeleccionado!);
      },
      error: err => this.snack.open(err.error?.message || 'Error al eliminar', 'OK', { duration: 3000 })
    });
  }

  claseBadge(clase: string): string {
    return clase === 'PRIMERA' ? 'badge badge-warning'
         : clase === 'EJECUTIVA' ? 'badge badge-info'
         : 'badge';
  }
}
