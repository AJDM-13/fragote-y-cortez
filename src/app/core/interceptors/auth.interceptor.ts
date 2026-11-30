import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { NotificacionService } from '../services/notificacion.service';

/** Adjunta el JWT a las llamadas a FastAPI y gestiona sesiones expiradas (401). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notificacion = inject(NotificacionService);

  const esApi = req.url.startsWith(environment.apiUrl);
  const token = auth.token();
  const peticion = token && esApi ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      const esLogin = req.url.includes('/auth/google');
      if (error.status === 401 && esApi && !esLogin) {
        auth.cerrarSesion(false);
        notificacion.error('Tu sesión expiró. Inicia sesión nuevamente.', 'Sesión finalizada');
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};
