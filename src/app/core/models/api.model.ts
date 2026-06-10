export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface Pasajero {
  idPasajero: number;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  genero: string;
  nacionalidad: string;
  tipoDocumento: string;
  numeroDocumento: string;
  telefono: string;
  email: string;
  direccion: string;
  fechaRegistro: string;
}

export interface Aeropuerto {
  idAeropuerto: number;
  codigoIata: string;
  nombre: string;
  ciudad: string;
  pais: string;
  timezone: string;
  estado: string;
}

export interface Vuelo {
  idVuelo: number;
  idRuta: number;
  origenIata: string;
  origenCiudad: string;
  destinoIata: string;
  destinoCiudad: string;
  idAvion: number;
  matriculaAvion: string;
  modeloAvion: string;
  numeroVuelo: string;
  fechaSalida: string;
  fechaLlegada: string;
  puertaEmbarque: string;
  terminal: string;
  estadoVuelo: string;
  capacidadDisponible: number;
}

export interface Reserva {
  idReserva: number;
  codigoReserva: string;
  idPasajero: number;
  nombrePasajero: string;
  documentoPasajero: string;
  idVuelo: number;
  numeroVuelo: string;
  origenIata: string;
  destinoIata: string;
  fechaSalida: string;
  fechaReserva: string;
  estado: string;
  total: number;
}

export interface Ticket {
  idTicket: number;
  numeroTicket: string;
  idReserva: number;
  codigoReserva: string;
  idAsiento: number;
  codigoAsiento: string;
  clase: string;
  fechaEmision: string;
  boardingGroup: string;
  boardingTime: string;
  gate: string;
  qrCode: string;
  barcode: string;
  estado: string;
  nombrePasajero: string;
  documentoPasajero: string;
  numeroVuelo: string;
  origenIata: string;
  origenCiudad: string;
  destinoIata: string;
  destinoCiudad: string;
  fechaSalida: string;
  fechaLlegada: string;
  terminal: string;
}

export interface Checkin {
  idCheckin: number;
  idTicket: number;
  numeroTicket: string;
  fechaCheckin: string;
  usuarioCheckin: string;
  estado: string;
  nombrePasajero: string;
  numeroVuelo: string;
  codigoAsiento: string;
}

export interface Pago {
  idPago: number;
  idReserva: number;
  codigoReserva: string;
  metodoPago: string;
  monto: number;
  moneda: string;
  referenciaPago: string;
  fechaPago: string;
  estado: string;
}

export interface Equipaje {
  idEquipaje: number;
  idTicket: number;
  numeroTicket: string;
  tipo: string;
  peso: number;
  etiqueta: string;
  estado: string;
}

export interface Asiento {
  idAsiento: number;
  idAvion: number;
  codigoAsiento: string;
  clase: string;
  estado: string;
}

export interface Avion {
  idAvion: number;
  idModelo: number;
  matricula: string;
  fabricante: string;
  modelo: string;
  anioFabricacion: number;
  estado: string;
}

export interface ModeloAvion {
  idModelo: number;
  fabricante: string;
  modelo: string;
  capacidadPasajeros: number;
}

export interface Ruta {
  idRuta: number;
  idAeropuertoOrigen: number;
  idAeropuertoDestino: number;
  origenIata: string;
  origenCiudad: string;
  destinoIata: string;
  destinoCiudad: string;
  distanciaKm: number;
  duracionEstimada: number;
  estado: string;
}
