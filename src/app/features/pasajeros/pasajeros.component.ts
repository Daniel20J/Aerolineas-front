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
import { Pasajero } from '../../core/models/api.model';

@Component({
  selector: 'app-pasajeros',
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
          <h2 class="page-title">Pasajeros</h2>
          <p class="page-subtitle">{{ total() }} pasajeros registrados</p>
        </div>
        <button mat-raised-button color="primary" (click)="abrirFormulario()">
          <mat-icon>person_add</mat-icon> Nuevo Pasajero
        </button>
      </div>

      <!-- Búsqueda -->
      <mat-card class="mb-4">
        <mat-card-content>
          <div class="search-row">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Buscar por nombre, documento o email</mat-label>
              <input matInput [(ngModel)]="searchQ" (keyup.enter)="buscar()" placeholder="Ingresa para buscar...">
              <mat-icon matSuffix>search</mat-icon>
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
            <mat-card-title>{{ editando() ? 'Editar' : 'Nuevo' }} Pasajero</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="form" (ngSubmit)="guardar()" class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>Nombres</mat-label>
                <input matInput formControlName="nombres" placeholder="Juan Carlos">
                @if (form.get('nombres')?.invalid && form.get('nombres')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Apellidos</mat-label>
                <input matInput formControlName="apellidos" placeholder="Gómez Rodríguez">
                @if (form.get('apellidos')?.invalid && form.get('apellidos')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Tipo de documento</mat-label>
                <mat-select formControlName="tipoDocumento">
                  <mat-option value="CC">Cédula de Ciudadanía</mat-option>
                  <mat-option value="CE">Cédula de Extranjería</mat-option>
                  <mat-option value="PASAPORTE">Pasaporte</mat-option>
                  <mat-option value="TI">Tarjeta de Identidad</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Número de documento</mat-label>
                <input matInput formControlName="numeroDocumento" placeholder="79456123">
                @if (form.get('numeroDocumento')?.invalid && form.get('numeroDocumento')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fecha de nacimiento</mat-label>
                <input matInput formControlName="fechaNacimiento" type="date">
                @if (form.get('fechaNacimiento')?.invalid && form.get('fechaNacimiento')?.touched) {
                  <mat-error>Requerido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Género</mat-label>
                <mat-select formControlName="genero">
                  <mat-option value="MASCULINO">Masculino</mat-option>
                  <mat-option value="FEMENINO">Femenino</mat-option>
                  <mat-option value="OTRO">Otro</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Nacionalidad</mat-label>
                <input matInput formControlName="nacionalidad" placeholder="Colombiano">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Teléfono</mat-label>
                <input matInput formControlName="telefono" placeholder="+573001234567">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Email</mat-label>
                <input matInput formControlName="email" type="email" placeholder="juan@email.com">
                @if (form.get('email')?.invalid && form.get('email')?.touched) {
                  <mat-error>Email inválido</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="col-span-2">
                <mat-label>Dirección</mat-label>
                <input matInput formControlName="direccion" placeholder="Calle 123 #45-67">
              </mat-form-field>

              <div class="form-actions col-span-2">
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
      <mat-card>
        @if (loading()) { <mat-progress-bar mode="indeterminate"/> }
        <mat-card-content class="p-0">
          <table mat-table [dataSource]="pasajeros()" class="w-full">
            <ng-container matColumnDef="documento">
              <th mat-header-cell *matHeaderCellDef>Documento</th>
              <td mat-cell *matCellDef="let p">
                <span class="doc-type">{{ p.tipoDocumento }}</span>
                <strong>{{ p.numeroDocumento }}</strong>
              </td>
            </ng-container>
            <ng-container matColumnDef="nombre">
              <th mat-header-cell *matHeaderCellDef>Nombre</th>
              <td mat-cell *matCellDef="let p">{{ p.nombres }} {{ p.apellidos }}</td>
            </ng-container>
            <ng-container matColumnDef="nacionalidad">
              <th mat-header-cell *matHeaderCellDef>Nacionalidad</th>
              <td mat-cell *matCellDef="let p">{{ p.nacionalidad ?? '-' }}</td>
            </ng-container>
            <ng-container matColumnDef="contacto">
              <th mat-header-cell *matHeaderCellDef>Contacto</th>
              <td mat-cell *matCellDef="let p">
                {{ p.email ?? '-' }}<br>
                <small>{{ p.telefono ?? '-' }}</small>
              </td>
            </ng-container>
            <ng-container matColumnDef="fechaRegistro">
              <th mat-header-cell *matHeaderCellDef>Registrado</th>
              <td mat-cell *matCellDef="let p">{{ p.fechaRegistro | date:'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="acciones">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let p">
                <button mat-icon-button matTooltip="Editar" (click)="editar(p)">
                  <mat-icon>edit</mat-icon>
                </button>
                @if (auth.isAdmin()) {
                  <button mat-icon-button color="warn" matTooltip="Eliminar" (click)="eliminar(p)">
                    <mat-icon>delete</mat-icon>
                  </button>
                }
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns;"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="no-data" [attr.colspan]="columns.length">No se encontraron pasajeros</td>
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
    .search-row { display: flex; gap: 16px; align-items: center; padding-top: 8px; }
    .search-field { flex: 1; }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;
      padding-top: 8px;
    }
    .col-span-2 { grid-column: span 2; }
    .form-actions { display: flex; gap: 8px; align-items: center; }
    .doc-type {
      font-size: 10px; background: #e3f2fd; color: #01579b;
      padding: 1px 5px; border-radius: 3px; margin-right: 6px;
    }
    .no-data { text-align: center; padding: 40px; color: #999; }
    .mb-4 { margin-bottom: 16px; }
    .p-0 { padding: 0; }
    .w-full { width: 100%; }
  `]
})
export class PasajerosComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  auth = inject(AuthService);

  columns = ['documento', 'nombre', 'nacionalidad', 'contacto', 'fechaRegistro', 'acciones'];
  pasajeros = signal<Pasajero[]>([]);
  total = signal(0);
  loading = signal(false);
  saving = signal(false);
  mostrarFormulario = signal(false);
  editando = signal<Pasajero | null>(null);

  page = 0;
  pageSize = 20;
  searchQ = '';

  form: FormGroup = this.fb.group({
    nombres:         ['', Validators.required],
    apellidos:       ['', Validators.required],
    tipoDocumento:   ['CC', Validators.required],
    numeroDocumento: ['', Validators.required],
    fechaNacimiento: ['', Validators.required],
    genero:          [''],
    nacionalidad:    [''],
    telefono:        [''],
    email:           ['', Validators.email],
    direccion:       ['']
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.getPasajeros(this.searchQ, this.page, this.pageSize).subscribe({
      next: r => { this.pasajeros.set(r.content); this.total.set(r.totalElements); },
      complete: () => this.loading.set(false)
    });
  }

  buscar(): void { this.page = 0; this.load(); }
  onPage(e: PageEvent): void { this.page = e.pageIndex; this.pageSize = e.pageSize; this.load(); }

  abrirFormulario(): void {
    this.editando.set(null);
    this.form.reset({ tipoDocumento: 'CC' });
    this.mostrarFormulario.set(true);
  }

  editar(p: Pasajero): void {
    this.editando.set(p);
    this.form.patchValue({
      ...p,
      fechaNacimiento: p.fechaNacimiento?.substring(0, 10)
    });
    this.mostrarFormulario.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarFormulario(): void {
    this.mostrarFormulario.set(false);
    this.editando.set(null);
    this.form.reset({ tipoDocumento: 'CC' });
  }

  guardar(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = this.form.value;
    const req = this.editando()
      ? this.api.updatePasajero(this.editando()!.idPasajero, data)
      : this.api.createPasajero(data);
    req.subscribe({
      next: () => {
        this.snack.open('Pasajero guardado correctamente', 'OK', { duration: 3000 });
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

  eliminar(p: Pasajero): void {
    if (!confirm(`¿Eliminar a ${p.nombres} ${p.apellidos}? Esta acción no se puede deshacer.`)) return;
    this.api.deletePasajero(p.idPasajero).subscribe({
      next: () => {
        this.snack.open('Pasajero eliminado', 'OK', { duration: 3000 });
        this.load();
      },
      error: err => this.snack.open(err.error?.message || 'Error al eliminar', 'OK', { duration: 4000 })
    });
  }
}
