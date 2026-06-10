import { Component, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Aeropuerto } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-aeropuertos',
  standalone: true,
  imports: [
    ReactiveFormsModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatTableModule, MatPaginatorModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatTooltipModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header mb-4">
        <div>
          <h2 class="page-title">Aeropuertos</h2>
          <span class="subtitle">Gestión de aeropuertos y terminales</span>
        </div>
        @if (auth.isAdmin()) {
          <button mat-raised-button color="primary" (click)="abrirFormulario()">
            <mat-icon>add</mat-icon> Nuevo Aeropuerto
          </button>
        }
      </div>

      <!-- Filtro -->
      <mat-card class="mb-4">
        <mat-card-content class="pt-3">
          <div class="filter-row">
            <mat-form-field appearance="outline" class="field-grow">
              <mat-label>Buscar</mat-label>
              <input matInput [(ngModel)]="filtro" (ngModelChange)="onFiltroChange()" placeholder="Nombre, IATA, ciudad..." autocomplete="off">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Formulario inline -->
      @if (mostrarFormulario()) {
        <mat-card class="mb-4 form-card">
          <mat-card-header>
            <mat-card-title>{{ editando() ? 'Editar' : 'Nuevo' }} Aeropuerto</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="guardar()" class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>Código IATA</mat-label>
                <input matInput formControlName="codigoIata" placeholder="BOG" maxlength="3" style="text-transform:uppercase">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Nombre</mat-label>
                <input matInput formControlName="nombre" placeholder="Aeropuerto El Dorado">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Ciudad</mat-label>
                <input matInput formControlName="ciudad" placeholder="Bogotá">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>País</mat-label>
                <input matInput formControlName="pais" placeholder="Colombia">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Zona Horaria</mat-label>
                <input matInput formControlName="timezone" placeholder="America/Bogota">
              </mat-form-field>

              <div class="form-actions">
                <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || saving()">
                  @if (saving()) { <mat-spinner diameter="18"/> } @else { Guardar }
                </button>
                <button mat-stroked-button type="button" (click)="cancelarFormulario()">Cancelar</button>
              </div>
            </form>
          </mat-card-content>
        </mat-card>
      }

      <!-- Tabla -->
      @if (loading()) {
        <div class="loading-center"><mat-spinner diameter="40"/></div>
      } @else {
        <mat-card>
          <mat-card-content class="p-0">
            <table mat-table [dataSource]="aeropuertos()" class="w-full">
              <ng-container matColumnDef="iata">
                <th mat-header-cell *matHeaderCellDef>IATA</th>
                <td mat-cell *matCellDef="let r">
                  <span class="iata-badge">{{ r.codigoIata }}</span>
                </td>
              </ng-container>
              <ng-container matColumnDef="nombre">
                <th mat-header-cell *matHeaderCellDef>Nombre</th>
                <td mat-cell *matCellDef="let r">{{ r.nombre }}</td>
              </ng-container>
              <ng-container matColumnDef="ciudad">
                <th mat-header-cell *matHeaderCellDef>Ciudad</th>
                <td mat-cell *matCellDef="let r">{{ r.ciudad }}</td>
              </ng-container>
              <ng-container matColumnDef="pais">
                <th mat-header-cell *matHeaderCellDef>País</th>
                <td mat-cell *matCellDef="let r">{{ r.pais }}</td>
              </ng-container>
              <ng-container matColumnDef="zona">
                <th mat-header-cell *matHeaderCellDef>Zona Horaria</th>
                <td mat-cell *matCellDef="let r">{{ r.timezone }}</td>
              </ng-container>
              @if (auth.isAdmin()) {
                <ng-container matColumnDef="acciones">
                  <th mat-header-cell *matHeaderCellDef></th>
                  <td mat-cell *matCellDef="let r">
                    <button mat-icon-button matTooltip="Editar" (click)="editar(r)">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" matTooltip="Eliminar" (click)="eliminar(r)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>
              }

              <tr mat-header-row *matHeaderRowDef="displayedColumns()"></tr>
              <tr mat-row *matRowDef="let r; columns: displayedColumns()"></tr>

              <tr class="mat-row" *matNoDataRow>
                <td [attr.colspan]="displayedColumns().length" class="no-data-cell">
                  No se encontraron aeropuertos
                </td>
              </tr>
            </table>
          </mat-card-content>
          <mat-paginator [length]="total()" [pageSize]="pageSize" [pageSizeOptions]="[10, 20, 50]"
            (page)="onPage($event)" showFirstLastButtons/>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .page-title { font-size: 24px; font-weight: 700; margin: 0; }
    .subtitle { color: var(--text-secondary); font-size: 14px; }
    .filter-row { display: flex; gap: 12px; }
    .field-grow { flex: 1; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .form-actions { display: flex; gap: 8px; align-items: center; grid-column: 1 / -1; }
    .iata-badge { font-weight: 700; font-size: 15px; color: var(--primary); letter-spacing: 1px; }
    .loading-center { display: flex; justify-content: center; padding: 48px; }
    .no-data-cell { text-align: center; padding: 32px; color: var(--text-secondary); }
    .mb-4 { margin-bottom: 16px; }
    .pt-3 { padding-top: 12px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
  `]
})
export class AeropuertosComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  aeropuertos = signal<Aeropuerto[]>([]);
  total = signal(0);
  loading = signal(false);
  saving = signal(false);
  mostrarFormulario = signal(false);
  editando = signal<Aeropuerto | null>(null);

  filtro = '';
  pageSize = 20;
  currentPage = 0;
  private filtroTimer: any;

  form: FormGroup = this.fb.group({
    codigoIata: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
    nombre: ['', Validators.required],
    ciudad: ['', Validators.required],
    pais: ['', Validators.required],
    timezone: ['', Validators.required]
  });

  ngOnInit(): void {
    this.cargar();
  }

  displayedColumns(): string[] {
    const cols = ['iata', 'nombre', 'ciudad', 'pais', 'zona'];
    if (this.auth.isAdmin()) cols.push('acciones');
    return cols;
  }

  cargar(): void {
    this.loading.set(true);
    this.api.getAeropuertos(this.filtro, this.currentPage, this.pageSize).subscribe({
      next: r => { this.aeropuertos.set(r.content); this.total.set(r.totalElements); this.loading.set(false); },
      error: () => { this.snack.open('Error al cargar aeropuertos', 'OK', { duration: 3000 }); this.loading.set(false); }
    });
  }

  onFiltroChange(): void {
    clearTimeout(this.filtroTimer);
    this.filtroTimer = setTimeout(() => { this.currentPage = 0; this.cargar(); }, 350);
  }

  onPage(e: PageEvent): void {
    this.currentPage = e.pageIndex;
    this.pageSize = e.pageSize;
    this.cargar();
  }

  abrirFormulario(): void {
    this.editando.set(null);
    this.form.reset();
    this.mostrarFormulario.set(true);
  }

  editar(a: Aeropuerto): void {
    this.editando.set(a);
    this.form.patchValue(a);
    this.mostrarFormulario.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarFormulario(): void {
    this.mostrarFormulario.set(false);
    this.editando.set(null);
    this.form.reset();
  }

  eliminar(a: Aeropuerto): void {
    if (!confirm(`¿Eliminar aeropuerto ${a.codigoIata} - ${a.nombre}? Esta acción no se puede deshacer.`)) return;
    this.api.deleteAeropuerto(a.idAeropuerto).subscribe({
      next: () => {
        this.snack.open('Aeropuerto eliminado', 'OK', { duration: 3000 });
        this.cargar();
      },
      error: err => this.snack.open(err.error?.message || 'Error al eliminar', 'OK', { duration: 4000 })
    });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = { ...this.form.value, codigoIata: this.form.value.codigoIata?.toUpperCase() };
    const req = this.editando()
      ? this.api.updateAeropuerto(this.editando()!.idAeropuerto, data)
      : this.api.createAeropuerto(data);
    req.subscribe({
      next: () => {
        this.snack.open('Aeropuerto guardado', 'OK', { duration: 3000 });
        this.saving.set(false);
        this.cancelarFormulario();
        this.cargar();
      },
      error: (err) => {
        this.snack.open(err.error?.message || 'Error al guardar', 'OK', { duration: 4000 });
        this.saving.set(false);
      }
    });
  }
}
