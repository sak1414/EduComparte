import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

// Interfaz para el registro de usuario (ACTUALIZADA para BD normalizada)
export interface UsuarioRegistro {
  nombre: string;
  correo: string;
  contrasena: string;
  universidad_id: number;
  rol_id: number;
}

// Interfaz para el login
export interface UsuarioLogin {
  correo: string;
  contrasena: string;
}

// Interfaz para la respuesta del login (token JWT)
export interface RespuestaLogin {
  access_token: string;
  token_type: string;
  usuario?: {
    id: number;
    nombre: string;
    correo: string;
    universidad_id: number;
    rol_id: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://127.0.0.1:8000/api/auth';

  constructor(private http: HttpClient) {}

  registrar(usuario: UsuarioRegistro): Observable<any> {
    return this.http.post(`${this.apiUrl}/registro`, usuario);
  }

  login(credentials: UsuarioLogin): Observable<RespuestaLogin> {
    return this.http.post<RespuestaLogin>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response && response.access_token) {
          localStorage.setItem('token', response.access_token);
          localStorage.setItem('usuario', credentials.correo);
          if (response.usuario) {
            localStorage.setItem('usuario_id', response.usuario.id.toString());
          }
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('usuario_id');
  }

  estaAutenticado(): boolean {
    const token = localStorage.getItem('token');
    return token !== null;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUsuario(): string | null {
    return localStorage.getItem('usuario');
  }

  getUsuarioId(): number | null {
    const id = localStorage.getItem('usuario_id');
    return id ? parseInt(id, 10) : null;
  }
}