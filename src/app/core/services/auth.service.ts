import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, delay, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { SesionRespuesta, Usuario } from '../models/usuario.model';
import { NotificacionService } from './notificacion.service';
import { mensajeDeError } from '../utils/http.util';

const CLAVE_SESION = 'vigia_qc_sesion';

interface SesionGuardada {
  access_token: string;
  user: Usuario;
}

interface PayloadGoogle {
  sub?: string;
  email?: string;
  name?: string;
  given_name?: string;
  picture?: string;
}

/**
 * Autenticación con Google OAuth 2.0.
 *
 * - Modo demo: simula la sesión y decodifica el id_token recibido de Google.
 * - Modo real: envía el id_token a POST /api/v1/auth/google y guarda el JWT de FastAPI.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notificacion = inject(NotificacionService);

  private readonly _usuario = signal<Usuario | null>(null);
  private readonly _token = signal<string | null>(null);
  private promesaScriptGoogle?: Promise<void>;

  readonly usuario = this._usuario.asReadonly();
  readonly token = this._token.asReadonly();
  readonly estaAutenticado = computed(() => this._usuario() !== null && this._token() !== null);

  constructor() {
    this.restaurarSesion();
  }

  iniciarSesionDemo(): Observable<Usuario> {
    const usuario: Usuario = {
      id: 'usr_demo_001',
      nombre: 'Ana Torres',
      email: 'ana.torres@gildabalivian.edu.pe',
      foto_url: null,
      rol: 'Supervisora de calidad',
    };

    return of(usuario).pipe(
      delay(600),
      tap((u) => this.guardarSesion('demo.jwt.local', u)),
    );
  }

  loginConGoogle(idToken: string): Observable<Usuario> {
    if (environment.useMocks) {
      const payload = this.decodificarJwt(idToken);
      const usuario: Usuario = {
        id: payload.sub ?? 'usr_google_demo',
        nombre: payload.name ?? payload.given_name ?? 'Supervisor de calidad',
        email: payload.email ?? 'supervisor@demo.local',
        foto_url: payload.picture ?? null,
        rol: 'Supervisor de calidad',
      };

      return of(usuario).pipe(
        delay(600),
        tap((u) => this.guardarSesion(idToken, u)),
      );
    }

    return this.http
      .post<SesionRespuesta>(`${environment.apiUrl}/auth/google`, { id_token: idToken })
      .pipe(
        tap((respuesta) => this.guardarSesion(respuesta.access_token, respuesta.user)),
        map((respuesta) => respuesta.user),
      );
  }

  /**
   * Carga Google Identity Services y renderiza el botón oficial.
   * Devuelve false cuando el client_id es el placeholder del entorno de ejemplo.
   */
  async renderizarBotonGoogle(contenedor: HTMLElement): Promise<boolean> {
    if (!environment.googleClientId || environment.googleClientId.startsWith('000000')) {
      return false;
    }

    try {
      await this.cargarScriptGoogle();
      const google = window.google;
      if (!google) return false;

      google.accounts.id.initialize({
        client_id: environment.googleClientId,
        locale: 'es',
        callback: (respuesta) => {
          this.loginConGoogle(respuesta.credential).subscribe({
            error: (error: unknown) =>
              this.notificacion.error(mensajeDeError(error), 'No se pudo iniciar sesión'),
          });
        },
      });

      google.accounts.id.renderButton(contenedor, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'pill',
        logo_alignment: 'left',
        width: 360,
        locale: 'es',
      });

      return true;
    } catch {
      return false;
    }
  }

  cerrarSesion(redirigir = true): void {
    localStorage.removeItem(CLAVE_SESION);
    this._usuario.set(null);
    this._token.set(null);
    window.google?.accounts.id.disableAutoSelect();

    if (redirigir) {
      void this.router.navigate(['/login']);
    }
  }

  private guardarSesion(token: string, usuario: Usuario): void {
    const sesion: SesionGuardada = { access_token: token, user: usuario };
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    this._token.set(token);
    this._usuario.set(usuario);
  }

  private restaurarSesion(): void {
    try {
      const crudo = localStorage.getItem(CLAVE_SESION);
      if (!crudo) return;
      const sesion = JSON.parse(crudo) as SesionGuardada;
      if (sesion.access_token && sesion.user?.email) {
        this._token.set(sesion.access_token);
        this._usuario.set(sesion.user);
      }
    } catch {
      localStorage.removeItem(CLAVE_SESION);
    }
  }

  private decodificarJwt(token: string): PayloadGoogle {
    try {
      const partes = token.split('.');
      if (partes.length < 2) return {};
      const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
      const relleno = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const binario = atob(relleno);
      const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)) as PayloadGoogle;
    } catch {
      return {};
    }
  }

  private cargarScriptGoogle(): Promise<void> {
    if (window.google) return Promise.resolve();

    if (!this.promesaScriptGoogle) {
      this.promesaScriptGoogle = new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('No se pudo cargar Google Identity Services'));
        document.head.appendChild(script);
      });
    }

    return this.promesaScriptGoogle;
  }
}
