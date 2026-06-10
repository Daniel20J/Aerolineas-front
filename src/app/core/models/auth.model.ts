export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  idRol: number;
  nombres: string;
  apellidos: string;
  email: string;
  password: string;
  telefono?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  userId: number;
  email: string;
  nombres: string;
  apellidos: string;
  rol: string;
}

export interface JwtPayload {
  sub: string;
  userId: number;
  roles: string;
  iat: number;
  exp: number;
}
