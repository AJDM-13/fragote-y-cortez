import { AfterViewInit, Component, ElementRef, ViewChild, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacionService } from '../../../core/services/notificacion.service';
import { mensajeDeError } from '../../../core/utils/http.util';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements AfterViewInit {
  @ViewChild('googleHost') private googleHost?: ElementRef<HTMLElement>;

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notificacion = inject(NotificacionService);

  readonly useMocks = environment.useMocks;
  readonly anio = new Date().getFullYear();
  readonly cargandoDemo = signal(false);
  readonly cargandoGoogle = signal(false);
  readonly googleListo = signal(false);
  readonly googleDisponible = signal(false);

  constructor() {
    effect(() => {
      if (this.auth.estaAutenticado()) {
        const destino = this.route.snapshot.queryParamMap.get('returnUrl');
        const url = destino && destino.startsWith('/') ? destino : '/dashboard';
        void this.router.navigateByUrl(url);
      }
    });
  }

  ngAfterViewInit(): void {
    const host = this.googleHost?.nativeElement;
    if (!host) {
      this.googleListo.set(true);
      return;
    }

    void this.auth.renderizarBotonGoogle(host).then((disponible) => {
      this.googleDisponible.set(disponible);
      this.googleListo.set(true);
    });
  }

  entrarDemo(): void {
    this.cargandoDemo.set(true);
    this.auth
      .iniciarSesionDemo()
      .pipe(finalize(() => this.cargandoDemo.set(false)))
      .subscribe({
        error: (error: unknown) =>
          this.notificacion.error(mensajeDeError(error), 'No se pudo iniciar sesión'),
      });
  }

  continuarConGoogleDemo(): void {
    this.cargandoGoogle.set(true);
    this.auth
      .loginConGoogle(this.jwtDemo())
      .pipe(finalize(() => this.cargandoGoogle.set(false)))
      .subscribe({
        error: (error: unknown) =>
          this.notificacion.error(mensajeDeError(error), 'No se pudo validar la cuenta'),
      });
  }

  /**
   * JWT de ejemplo (sin firma) para ejercitar el mismo flujo de decodificación
   * que usa el id_token real de Google cuando no hay client_id configurado.
   */
  private jwtDemo(): string {
    const codificar = (valor: object): string =>
      btoa(JSON.stringify(valor)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const cabecera = codificar({ alg: 'none', typ: 'JWT' });
    const payload = codificar({
      sub: 'usr_google_demo',
      email: 'ana.torres@gildabalivian.edu.pe',
      name: 'Ana Torres',
      given_name: 'Ana',
      aud: environment.googleClientId,
      iss: 'https://accounts.google.com',
    });

    return `${cabecera}.${payload}.demo`;
  }
}
