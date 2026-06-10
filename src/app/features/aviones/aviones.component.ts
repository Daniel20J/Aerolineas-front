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
import { Avion, ModeloAvion } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-aviones',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatProgressBarModule, MatTooltipModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header mb-4">
        <div>
          <h2 class="page-title">Aviones</h2>
          <p class="page-subtitle">{{ aviones().length }} aviones registrados</p>
        </div>
        <button mat-raised-button color="primary" (click)="abrirFormulario()">
          <mat-icon>add</mat-icon> Nuevo Avión
        </button>
      </div>

      @if (mostrarFormulario()) {
        <mat-card class="mb-4">
          <mat-card-header>
            <mat-icon mat-card-avatar>{{ editando() ? 'edit' : 'airplanemode_active' }}</mat-icon>
            <mat-card-title>{{ editando() ? 'Editar Avión' : 'Nuevo Avión' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="guardar()" class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>Modelo</mat-label>
                <mat-select formControlName="idModelo">
                  @for (m of modelos(); track m.idModelo) {
                    <mat-option [value]="m.idModelo">
                      {{ m.fabricante }} {{ m.modelo }}
                      @if (m.capacidadPasajeros) { &nbsp;({{ m.capacidadPasajeros }} pax) }
                    </mat-option>
                  }
                </mat-select>
                @if (form.get('idModelo')?.invalid && form.get('idModelo')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Matrícula</mat-label>
                <input matInput formControlName="matricula" placeholder="HK-1234" style="text-transform:uppercase">
                @if (form.get('matricula')?.invalid && form.get('matricula')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Año de fabricación</mat-label>
                <input matInput type="number" formControlName="anioFabricacion" min="1950" [max]="currentYear">
              </mat-form-field>

              <div class="form-actions col-span-full">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving()">
                  @if (saving()) { <mat-spinner diameter="18"/> } @else { {{ editando() ? 'Guardar cambios' : 'Registrar Avión' }} }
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
          <table mat-table [dataSource]="aviones()" class="w-full">
            <ng-container matColumnDef="matricula">
              <th mat-header-cell *matHeaderCellDef>Matrícula</th>
              <td mat-cell *matCellDef="let a"><strong>{{ a.matricula }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="modelo">
              <th mat-header-cell *matHeaderCellDef>Modelo</th>
              <td mat-cell *matCellDef="let a">{{ a.fabricante }} {{ a.modelo }}</td>
            </ng-container>
            <ng-container matColumnDef="anio">
              <th mat-header-cell *matHeaderCellDef>Año</th>
              <td mat-cell *matCellDef="let a">{{ a.anioFabricacion ?? '-' }}</td>
            </ng-container>
            <ng-container matColumnDef="estado">
              <th mat-header-cell *matHeaderCellDef>Estado</th>
              <td mat-cell *matCellDef="let a">
                <span [class]="estadoBadge(a.estado)">{{ a.estado }}</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let a">
                <button mat-icon-button matTooltip="Editar" (click)="editar(a)">
                  <mat-icon>edit</mat-icon>
                </button>
                @if (a.estado === 'ACTIVO') {
                  <button mat-icon-button color="warn" matTooltip="Dar de baja" (click)="cambiarEstado(a, 'INACTIVO')">
                    <mat-icon>block</mat-icon>
                  </button>
                } @else {
                  <button mat-icon-button color="primary" matTooltip="Reactivar" (click)="cambiarEstado(a, 'ACTIVO')">
                    <mat-icon>check_circle</mat-icon>
                  </button>
                }
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="no-data" [attr.colspan]="columns.length">No hay aviones</td>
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
    .no-data { text-align: center; padding: 40px; color: #999; }
    .mb-4 { margin-bottom: 16px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
  `]
})
export class AvionesComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  columns = ['matricula', 'modelo', 'anio', 'estado', 'acciones'];
  aviones = signal<Avion[]>([]);
  modelos = signal<ModeloAvion[]>([]);
  loading = signal(false);
  saving = signal(false);
  mostrarFormulario = signal(false);
  editando = signal<Avion | null>(null);
  currentYear = new Date().getFullYear();

  form: FormGroup = this.fb.group({
    idModelo: [null, Validators.required],
    matricula: ['', Validators.required],
    anioFabricacion: [null]
  });

  ngOnInit(): void {
    this.load();
    this.api.getModelosAvion().subscribe(list => this.modelos.set(list));
  }

  load(): void {
    this.loading.set(true);
    this.api.getAvionesTodos().subscribe({
      next: list => { this.aviones.set(list); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  abrirFormulario(): void {
    this.editando.set(null);
    this.form.reset();
    this.mostrarFormulario.set(true);
  }

  editar(a: Avion): void {
    this.editando.set(a);
    this.form.patchValue({ idModelo: a.idModelo, matricula: a.matricula, anioFabricacion: a.anioFabricacion });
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
      ? this.api.updateAvion(this.editando()!.idAvion, data)
      : this.api.createAvion(data);
    op.subscribe({
      next: () => {
        this.snack.open(this.editando() ? 'Avión actualizado' : 'Avión registrado', 'OK', { duration: 3000 });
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

  cambiarEstado(a: Avion, estado: string): void {
    this.api.cambiarEstadoAvion(a.idAvion, estado).subscribe({
      next: () => { this.snack.open(`Avión ${estado.toLowerCase()}`, 'OK', { duration: 3000 }); this.load(); },
      error: () => this.snack.open('Error al cambiar estado', 'OK', { duration: 3000 })
    });
  }

  estadoBadge(estado: string): string {
    return estado === 'ACTIVO' ? 'badge badge-success'
         : estado === 'MANTENIMIENTO' ? 'badge badge-warning'
         : 'badge badge-danger';
  }
}
