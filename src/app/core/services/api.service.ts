import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PagedResponse, Pasajero, Aeropuerto, Vuelo, Reserva, Ticket, Checkin, Pago, Equipaje, Avion, ModeloAvion, Ruta, Asiento } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class ApiService {

  constructor(private http: HttpClient) {}

  // ---- PASAJEROS ----
  getPasajeros(q = '', page = 0, size = 20): Observable<PagedResponse<Pasajero>> {
    const params = new HttpParams().set('page', page).set('size', size).set('q', q);
    return this.http.get<PagedResponse<Pasajero>>('/api/pasajeros', { params });
  }
  getPasajero(id: number): Observable<Pasajero> {
    return this.http.get<Pasajero>(`/api/pasajeros/${id}`);
  }
  createPasajero(data: Partial<Pasajero>): Observable<Pasajero> {
    return this.http.post<Pasajero>('/api/pasajeros', data);
  }
  updatePasajero(id: number, data: Partial<Pasajero>): Observable<Pasajero> {
    return this.http.put<Pasajero>(`/api/pasajeros/${id}`, data);
  }
  deletePasajero(id: number): Observable<void> {
    return this.http.delete<void>(`/api/pasajeros/${id}`);
  }

  // ---- AEROPUERTOS ----
  getAeropuertos(q = '', page = 0, size = 20): Observable<PagedResponse<Aeropuerto>> {
    const params = new HttpParams().set('page', page).set('size', size).set('q', q);
    return this.http.get<PagedResponse<Aeropuerto>>('/api/aeropuertos', { params });
  }
  createAeropuerto(data: Partial<Aeropuerto>): Observable<Aeropuerto> {
    return this.http.post<Aeropuerto>('/api/aeropuertos', data);
  }
  updateAeropuerto(id: number, data: Partial<Aeropuerto>): Observable<Aeropuerto> {
    return this.http.put<Aeropuerto>(`/api/aeropuertos/${id}`, data);
  }

  // ---- VUELOS ----
  getVuelos(params: Record<string, string | number> = {}): Observable<PagedResponse<Vuelo>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([k, v]) => httpParams = httpParams.set(k, v));
    return this.http.get<PagedResponse<Vuelo>>('/api/vuelos', { params: httpParams });
  }
  getVuelo(id: number): Observable<Vuelo> {
    return this.http.get<Vuelo>(`/api/vuelos/${id}`);
  }
  createVuelo(data: any): Observable<Vuelo> {
    return this.http.post<Vuelo>('/api/vuelos', data);
  }
  updateVuelo(id: number, data: any): Observable<Vuelo> {
    return this.http.put<Vuelo>(`/api/vuelos/${id}`, data);
  }
  cambiarEstadoVuelo(id: number, estado: string, observacion = ''): Observable<Vuelo> {
    return this.http.patch<Vuelo>(`/api/vuelos/${id}/estado`, { estado, observacion });
  }

  // ---- RESERVAS ----
  getReservas(params: Record<string, string | number> = {}): Observable<PagedResponse<Reserva>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([k, v]) => httpParams = httpParams.set(k, v));
    return this.http.get<PagedResponse<Reserva>>('/api/reservas', { params: httpParams });
  }
  getReserva(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`/api/reservas/${id}`);
  }
  createReserva(data: any): Observable<Reserva> {
    return this.http.post<Reserva>('/api/reservas', data);
  }
  cancelarReserva(id: number): Observable<Reserva> {
    return this.http.patch<Reserva>(`/api/reservas/${id}/cancelar`, {});
  }
  getReservaByCodigo(codigo: string): Observable<Reserva> {
    return this.http.get<Reserva>(`/api/reservas/codigo/${codigo}`);
  }

  // ---- TICKETS ----
  getTicket(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`/api/tickets/${id}`);
  }
  getTicketByNumero(numero: string): Observable<Ticket> {
    return this.http.get<Ticket>(`/api/tickets/numero/${numero}`);
  }
  getTicketsByReserva(idReserva: number): Observable<PagedResponse<Ticket>> {
    return this.http.get<PagedResponse<Ticket>>(`/api/tickets/reserva/${idReserva}`);
  }
  getTicketsByPasajero(idPasajero: number, page = 0, size = 10): Observable<PagedResponse<Ticket>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedResponse<Ticket>>(`/api/tickets/pasajero/${idPasajero}`, { params });
  }
  getBoardingPass(idTicket: number): Observable<Blob> {
    return this.http.get(`/api/tickets/${idTicket}/boarding-pass`, { responseType: 'blob' });
  }

  // ---- CHECK-IN ----
  realizarCheckin(idTicket: number, usuarioCheckin: string): Observable<Checkin> {
    return this.http.post<Checkin>('/api/checkin', { idTicket, usuarioCheckin });
  }
  getCheckinsByVuelo(vueloId: number, page = 0, size = 50): Observable<PagedResponse<Checkin>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedResponse<Checkin>>(`/api/checkin/vuelo/${vueloId}`, { params });
  }

  // ---- PAGOS ----
  getPagosByReserva(idReserva: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`/api/pagos/reserva/${idReserva}`);
  }
  registrarPago(data: any): Observable<Pago> {
    return this.http.post<Pago>('/api/pagos', data);
  }

  // ---- EQUIPAJE ----
  getEquipajeByTicket(idTicket: number): Observable<Equipaje[]> {
    return this.http.get<Equipaje[]>(`/api/equipaje/ticket/${idTicket}`);
  }
  registrarEquipaje(data: any): Observable<Equipaje> {
    return this.http.post<Equipaje>('/api/equipaje', data);
  }

  // ---- AEROPUERTOS (delete) ----
  deleteAeropuerto(id: number): Observable<void> {
    return this.http.delete<void>(`/api/aeropuertos/${id}`);
  }

  // ---- PASAJEROS (buscar por documento) ----
  getPasajeroByDocumento(numero: string): Observable<Pasajero> {
    return this.http.get<Pasajero>(`/api/pasajeros/documento/${numero}`);
  }

  // ---- RUTAS ----
  getRutas(): Observable<Ruta[]> {
    return this.http.get<Ruta[]>('/api/rutas');
  }
  getRutasTodas(): Observable<Ruta[]> {
    return this.http.get<Ruta[]>('/api/rutas/todas');
  }
  createRuta(data: any): Observable<Ruta> {
    return this.http.post<Ruta>('/api/rutas', data);
  }
  updateRuta(id: number, data: any): Observable<Ruta> {
    return this.http.put<Ruta>(`/api/rutas/${id}`, data);
  }
  deleteRuta(id: number): Observable<void> {
    return this.http.delete<void>(`/api/rutas/${id}`);
  }

  // ---- AVIONES ----
  getAviones(): Observable<Avion[]> {
    return this.http.get<Avion[]>('/api/aviones');
  }
  getAvionesTodos(): Observable<Avion[]> {
    return this.http.get<Avion[]>('/api/aviones/todos');
  }
  getModelosAvion(): Observable<ModeloAvion[]> {
    return this.http.get<ModeloAvion[]>('/api/aviones/modelos');
  }
  createAvion(data: any): Observable<Avion> {
    return this.http.post<Avion>('/api/aviones', data);
  }
  updateAvion(id: number, data: any): Observable<Avion> {
    return this.http.put<Avion>(`/api/aviones/${id}`, data);
  }
  cambiarEstadoAvion(id: number, estado: string): Observable<Avion> {
    return this.http.patch<Avion>(`/api/aviones/${id}/estado`, { estado });
  }

  // ---- ASIENTOS ----
  getAsientosDisponibles(vueloId: number): Observable<Asiento[]> {
    const params = new HttpParams().set('vueloId', vueloId);
    return this.http.get<Asiento[]>('/api/asientos/disponibles', { params });
  }
  getAsientosByAvion(idAvion: number): Observable<Asiento[]> {
    const params = new HttpParams().set('idAvion', idAvion);
    return this.http.get<Asiento[]>('/api/asientos', { params });
  }
  createAsiento(data: any): Observable<Asiento> {
    return this.http.post<Asiento>('/api/asientos', data);
  }
  updateAsiento(id: number, data: any): Observable<Asiento> {
    return this.http.put<Asiento>(`/api/asientos/${id}`, data);
  }
  deleteAsiento(id: number): Observable<void> {
    return this.http.delete<void>(`/api/asientos/${id}`);
  }
}
