import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

interface ItemNavegacion {
  etiqueta: string;
  ruta: string;
  icono: 'panel' | 'lista';
  exacto: boolean;
}

@Component({
  selector: 'app-shell',
  standalone: false,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private suscripciones?: Subscription;
  private temporizador?: number;

  readonly usuario = this.auth.usuario;
  readonly anio = new Date().getFullYear();
  readonly menuAbierto = signal(false);
  readonly urlActual = signal(this.router.url);
  readonly horaActual = signal('');
  readonly fechaHoy = signal('');

  readonly navegacion: ItemNavegacion[] = [
    { etiqueta: 'Panel de control', ruta: '/dashboard', icono: 'panel', exacto: true },
    { etiqueta: 'Detecciones', ruta: '/dashboard/detecciones', icono: 'lista', exacto: false },
  ];

  readonly tituloPagina = computed(() =>
    this.urlActual().includes('/detecciones') ? 'Detecciones' : 'Panel de control',
  );

  readonly iniciales = computed(() => {
    const nombre = this.usuario()?.nombre ?? '';
    return nombre
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() ?? '')
      .join('');
  });

  ngOnInit(): void {
    this.actualizarReloj();

    this.suscripciones = new Subscription();
    this.suscripciones.add(
      this.router.events.pipe(filter((evento) => evento instanceof NavigationEnd)).subscribe(() => {
        this.urlActual.set(this.router.url);
        this.menuAbierto.set(false);
      }),
    );

    this.temporizador = window.setInterval(() => this.actualizarReloj(), 30_000);
  }

  ngOnDestroy(): void {
    this.suscripciones?.unsubscribe();
    if (this.temporizador) window.clearInterval(this.temporizador);
  }

  cerrarSesion(): void {
    this.auth.cerrarSesion();
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  private actualizarReloj(): void {
    const ahora = new Date();
    this.horaActual.set(
      new Intl.DateTimeFormat('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/Lima',
      }).format(ahora),
    );
    this.fechaHoy.set(
      new Intl.DateTimeFormat('es-PE', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        timeZone: 'America/Lima',
      })
        .format(ahora)
        .replace('.', ''),
    );
  }
}
