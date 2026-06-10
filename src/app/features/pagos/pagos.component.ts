import { Component, signal, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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
import { MatChipsModule } from '@angular/material/chips';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { Pago, Reserva } from '../../core/models/api.model';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatDividerModule, MatChipsModule,
    DatePipe, CurrencyPipe
  ],
  template: `
    <div class="page-container">
      <h2 class="page-title mb-4">Gestión de Pagos</h2>

      <div class="pagos-layout">
        <!-- Panel izquierdo -->
        <div class="left-panel">
          <!-- Buscar Reserva -->
          <mat-card class="mb-4">
            <mat-card-header>
              <mat-icon mat-card-avatar>search</mat-icon>
              <mat-card-title>Buscar Reserva</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <form [formGroup]="busquedaForm" (ngSubmit)="buscarReserva()">
                <mat-form-field appearance="outline" class="w-full">
                  <mat-label>Código de Reserva</mat-label>
                  <input matInput formControlName="codigoReserva" placeholder="RES20260526..." autocomplete="off" style="text-transform:uppercase">
                  <mat-icon matSuffix>receipt</mat-icon>
                </mat-form-field>
                <button mat-raised-button color="primary" type="submit"
                  [disabled]="loadingReserva() || busquedaForm.invalid" class="w-full">
                  @if (loadingReserva()) { <mat-spinner diameter="18"/> } @else { <mat-icon>search</mat-icon> Buscar }
                </button>
              </form>
            </mat-card-content>
          </mat-card>

          <!-- Info Reserva -->
          @if (reserva()) {
            <mat-card class="mb-4">
              <mat-card-header>
                <mat-icon mat-card-avatar>receipt_long</mat-icon>
                <mat-card-title>{{ reserva()!.codigoReserva }}</mat-card-title>
                <mat-card-subtitle>
                  <span [class]="badgeClass(reserva()!.estado)">{{ reserva()!.estado }}</span>
                </mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div class="res-row">
                  <span class="res-label">Vuelo</span>
                  <strong>{{ reserva()!.numeroVuelo }}</strong>
                </div>
                <div class="res-row">
                  <span class="res-label">Pasajero</span>
                  <span>{{ reserva()!.nombrePasajero }}</span>
                </div>
                <div class="res-row">
                  <span class="res-label">Total</span>
                  <strong class="amount">{{ reserva()!.total | currency:'USD' }}</strong>
                </div>
                <div class="res-row">
                  <span class="res-label">Pagado</span>
                  <strong class="amount-paid">{{ totalPagado() | currency:'USD' }}</strong>
                </div>
                <div class="res-row">
                  <span class="res-label">Pendiente</span>
                  <strong [class]="pendiente() > 0 ? 'amount-pending' : 'amount-ok'">
                    {{ pendiente() | currency:'USD' }}
                  </strong>
                </div>
              </mat-card-content>
            </mat-card>

            <!-- Registrar Pago -->
            @if (pendiente() > 0 && reserva()!.estado !== 'CANCELADA') {
              <mat-card>
                <mat-card-header>
                  <mat-icon mat-card-avatar>payment</mat-icon>
                  <mat-card-title>Registrar Pago</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <form [formGroup]="pagoForm" (ngSubmit)="registrarPago()">
                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Monto</mat-label>
                      <input matInput type="number" formControlName="monto" min="0.01" step="0.01">
                      <span matTextPrefix>$&nbsp;</span>
                    </mat-form-field>
                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Método de Pago</mat-label>
                      <mat-select formControlName="metodoPago">
                        <mat-option value="TARJETA_CREDITO">Tarjeta de Crédito</mat-option>
                        <mat-option value="TARJETA_DEBITO">Tarjeta de Débito</mat-option>
                        <mat-option value="TRANSFERENCIA">Transferencia</mat-option>
                        <mat-option value="EFECTIVO">Efectivo</mat-option>
                        <mat-option value="PAYPAL">PayPal</mat-option>
                      </mat-select>
                    </mat-form-field>
                    <mat-form-field appearance="outline" class="w-full">
                      <mat-label>Referencia (opcional)</mat-label>
                      <input matInput formControlName="referencia">
                    </mat-form-field>
                    <button mat-raised-button color="accent" type="submit"
                      [disabled]="pagoForm.invalid || savingPago()" class="w-full">
                      @if (savingPago()) { <mat-spinner diameter="18"/> } @else { <mat-icon>check_circle</mat-icon> Confirmar Pago }
                    </button>
                  </form>
                </mat-card-content>
              </mat-card>
            }
          }
        </div>

        <!-- Panel derecho: historial de pagos -->
        @if (reserva()) {
          <mat-card>
            <mat-card-header>
              <mat-icon mat-card-avatar>history</mat-icon>
              <mat-card-title>Historial de Pagos</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (loadingPagos()) {
                <div class="loading-center"><mat-spinner diameter="32"/></div>
              } @else if (pagos().length === 0) {
                <div class="empty-state">
                  <mat-icon>receipt</mat-icon>
                  <span>Sin pagos registrados</span>
                </div>
              } @else {
                <div class="pagos-list">
                  @for (pago of pagos(); track pago.idPago) {
                    <div class="pago-item" [class.pago-confirmado]="pago.estado === 'CONFIRMADO'">
                      <div class="pago-icon">
                        <mat-icon>{{ metodoPagoIcon(pago.metodoPago) }}</mat-icon>
                      </div>
                      <div class="pago-info">
                        <strong>{{ pago.metodoPago }}</strong>
                        <span class="pago-fecha">{{ pago.fechaPago | date:'dd/MM/yyyy HH:mm' }}</span>
                        @if (pago.referenciaPago) {
                          <span class="pago-ref">Ref: {{ pago.referenciaPago }}</span>
                        }
                      </div>
                      <div class="pago-monto">
                        <strong>{{ pago.monto | currency:'USD' }}</strong>
                        <span [class]="badgeClass(pago.estado)">{{ pago.estado }}</span>
                      </div>
                    </div>
                  }
                </div>

                <mat-divider class="my-3"/>
                <div class="total-row">
                  <span>Total pagado</span>
                  <strong>{{ totalPagado() | currency:'USD' }}</strong>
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
    .pagos-layout { display: grid; grid-template-columns: 380px 1fr; gap: 24px; align-items: start; }
    .left-panel { display: flex; flex-direction: column; }
    .res-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid var(--border-color); }
    .res-label { font-size: 12px; text-transform: uppercase; color: var(--text-secondary); }
    .amount { font-size: 16px; }
    .amount-paid { color: #2e7d32; }
    .amount-pending { color: #c62828; }
    .amount-ok { color: #2e7d32; }
    .loading-center { display: flex; justify-content: center; padding: 32px; }
    .empty-state { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 32px; color: var(--text-secondary); }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .pagos-list { display: flex; flex-direction: column; gap: 8px; }
    .pago-item { display: flex; align-items: flex-start; gap: 12px; padding: 12px; border-radius: 8px; background: var(--surface-variant, rgba(0,0,0,0.04)); }
    .pago-confirmado { border-left: 3px solid #4caf50; }
    .pago-icon mat-icon { color: var(--primary); }
    .pago-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .pago-fecha { font-size: 12px; color: var(--text-secondary); }
    .pago-ref { font-size: 11px; color: var(--text-secondary); font-family: monospace; }
    .pago-monto { text-align: right; display: flex; flex-direction: column; gap: 4px; }
    .total-row { display: flex; justify-content: space-between; font-size: 15px; }
    .my-3 { margin: 12px 0; }
    .mb-4 { margin-bottom: 16px; }
    .w-full { width: 100%; }
    @media (max-width: 768px) {
      .pagos-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class PagosComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);

  busquedaForm: FormGroup = this.fb.group({ codigoReserva: ['', Validators.required] });
  pagoForm: FormGroup = this.fb.group({
    monto: [null, [Validators.required, Validators.min(0.01)]],
    metodoPago: ['TARJETA_CREDITO', Validators.required],
    referencia: ['']
  });

  reserva = signal<Reserva | null>(null);
  pagos = signal<Pago[]>([]);
  loadingReserva = signal(false);
  loadingPagos = signal(false);
  savingPago = signal(false);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const codigo = params['codigo'];
      if (codigo) {
        this.busquedaForm.patchValue({ codigoReserva: codigo });
        this.buscarReserva();
      }
    });
  }

  buscarReserva(): void {
    const codigo = this.busquedaForm.value.codigoReserva?.toUpperCase();
    if (!codigo) return;
    this.loadingReserva.set(true);
    this.api.getReservaByCodigo(codigo).subscribe({
      next: r => {
        this.reserva.set(r);
        this.loadingReserva.set(false);
        this.cargarPagos(r.idReserva);
      },
      error: () => {
        this.snack.open('Reserva no encontrada', 'OK', { duration: 3000 });
        this.loadingReserva.set(false);
      }
    });
  }

  cargarPagos(idReserva: number): void {
    this.loadingPagos.set(true);
    this.api.getPagosByReserva(idReserva).subscribe({
      next: list => { this.pagos.set(list); this.loadingPagos.set(false); },
      error: () => this.loadingPagos.set(false)
    });
  }

  registrarPago(): void {
    if (!this.reserva() || this.pagoForm.invalid) return;
    this.savingPago.set(true);
    const data = { ...this.pagoForm.value, idReserva: this.reserva()!.idReserva };
    this.api.registrarPago(data).subscribe({
      next: pago => {
        this.pagos.update(list => [...list, pago]);
        this.pagoForm.reset({ metodoPago: 'TARJETA_CREDITO' });
        this.snack.open('Pago registrado exitosamente', 'OK', { duration: 4000 });
        this.savingPago.set(false);
        // Refresh reserva to update balances
        this.buscarReserva();
      },
      error: (err) => {
        this.snack.open(err.error?.message || 'Error al registrar pago', 'OK', { duration: 4000 });
        this.savingPago.set(false);
      }
    });
  }

  totalPagado(): number {
    return this.pagos()
      .filter(p => p.estado === 'CONFIRMADO')
      .reduce((sum, p) => sum + p.monto, 0);
  }

  pendiente(): number {
    return Math.max(0, (this.reserva()?.total ?? 0) - this.totalPagado());
  }

  badgeClass(estado: string): string {
    const map: Record<string, string> = {
      'CONFIRMADO': 'badge badge-success',
      'PENDIENTE': 'badge badge-warning',
      'RECHAZADO': 'badge badge-danger',
      'REEMBOLSADO': 'badge badge-info',
      'CONFIRMADA': 'badge badge-success',
      'PENDIENTE_PAGO': 'badge badge-warning',
      'CANCELADA': 'badge badge-danger'
    };
    return map[estado] ?? 'badge';
  }

  metodoPagoIcon(metodo: string): string {
    const map: Record<string, string> = {
      'TARJETA_CREDITO': 'credit_card',
      'TARJETA_DEBITO': 'credit_card',
      'TRANSFERENCIA': 'account_balance',
      'EFECTIVO': 'payments',
      'PAYPAL': 'account_balance_wallet'
    };
    return map[metodo] ?? 'payment';
  }
}
