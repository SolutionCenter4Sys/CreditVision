import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface LoginRequest  { email: string; senha: string; }
export interface UsuarioLogado { id: string; nome: string; email: string; perfil: string; }
export interface AuthResponse  {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  usuario: UsuarioLogado;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  login(req: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, req).pipe(
      tap(res => {
        sessionStorage.setItem('cv_token',   res.accessToken);
        sessionStorage.setItem('cv_usuario', JSON.stringify(res.usuario));
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('cv_token');
    sessionStorage.removeItem('cv_usuario');
  }

  getToken(): string | null {
    return sessionStorage.getItem('cv_token');
  }

  getUsuario(): UsuarioLogado | null {
    const s = sessionStorage.getItem('cv_usuario');
    return s ? JSON.parse(s) : null;
  }

  isLogado(): boolean {
    return !!this.getToken();
  }
}
