import type { ChartConfiguration, ChartOptions, TooltipItem } from 'chart.js';
import {
  COLORES_GRAFICO,
  LINEAS_PRODUCCION,
  SEVERIDADES,
  TIPOS_DEFECTO,
  etiquetaLinea,
  opcionSeveridad,
  opcionTipo,
} from '../constants/catalogos';
import type { Deteccion, Severidad } from '../models/deteccion.model';
import { diasEntre, etiquetaFechaCorta, fechaEnLima, rangoUltimosDias } from './fecha.util';

const FUENTE = '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif';

function opcionesBase(): ChartOptions {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 650, easing: 'easeOutQuart' },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0d1728',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.25)',
        borderWidth: 1,
        padding: 11,
        cornerRadius: 9,
        displayColors: true,
        boxPadding: 4,
        titleFont: { family: FUENTE, size: 12, weight: 600 },
        bodyFont: { family: FUENTE, size: 12 },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#94a3b8',
          font: { family: FUENTE, size: 10.5 },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8,
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(148, 163, 184, 0.16)' },
        border: { display: false },
        ticks: {
          color: '#94a3b8',
          font: { family: FUENTE, size: 10.5 },
          precision: 0,
          padding: 6,
        },
      },
    },
  };
}

/** Serie diaria de detecciones para el gráfico de tendencia. */
export function configTendencia(detecciones: Deteccion[], dias: number): ChartConfiguration<'line'> {
  const { inicio, fin } = rangoUltimosDias(Math.max(1, dias));
  const total = new Map<string, number>();
  const graves = new Map<string, number>();

  for (const deteccion of detecciones) {
    const fecha = fechaEnLima(deteccion.fecha_hora);
    total.set(fecha, (total.get(fecha) ?? 0) + 1);
    if (deteccion.severidad === 'ALTA' || deteccion.severidad === 'CRITICA') {
      graves.set(fecha, (graves.get(fecha) ?? 0) + 1);
    }
  }

  const etiquetas: string[] = [];
  const datosTotal: number[] = [];
  const datosGraves: number[] = [];
  const diasRango = diasEntre(inicio, fin);
  const cursor = new Date(`${inicio}T12:00:00Z`);

  for (let i = 0; i < diasRango; i++) {
    const fecha = new Date(cursor.getTime() + i * 86_400_000).toISOString().slice(0, 10);
    etiquetas.push(etiquetaFechaCorta(fecha));
    datosTotal.push(total.get(fecha) ?? 0);
    datosGraves.push(graves.get(fecha) ?? 0);
  }

  return {
    type: 'line',
    data: {
      labels: etiquetas,
      datasets: [
        {
          label: 'Detecciones',
          data: datosTotal,
          borderColor: '#2563eb',
          backgroundColor: (contexto) => {
            const { ctx, chartArea } = contexto.chart;
            if (!chartArea) return 'rgba(37, 99, 235, 0.08)';
            const gradiente = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradiente.addColorStop(0, 'rgba(37, 99, 235, 0.22)');
            gradiente.addColorStop(1, 'rgba(37, 99, 235, 0)');
            return gradiente;
          },
          fill: true,
          tension: 0.38,
          borderWidth: 2.2,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: '#2563eb',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2,
        },
        {
          label: 'Alta / crítica',
          data: datosGraves,
          borderColor: '#ef4444',
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.38,
          borderWidth: 1.7,
          borderDash: [5, 4],
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: '#ef4444',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2,
        },
      ],
    },
    options: opcionesBase() as ChartOptions<'line'>,
  };
}

/** Distribución de defectos por tipo. */
export function configDona(detecciones: Deteccion[]): ChartConfiguration<'doughnut'> {
  const conteo = new Map<string, number>();
  for (const deteccion of detecciones) {
    conteo.set(deteccion.tipo_defecto, (conteo.get(deteccion.tipo_defecto) ?? 0) + 1);
  }

  const etiquetas = TIPOS_DEFECTO.map((tipo) => tipo.etiqueta);
  const datos = TIPOS_DEFECTO.map((tipo) => conteo.get(tipo.valor) ?? 0);
  const colores = TIPOS_DEFECTO.map((tipo) => opcionTipo(tipo.valor)?.color ?? COLORES_GRAFICO[0]);

  return {
    type: 'doughnut',
    data: {
      labels: etiquetas,
      datasets: [
        {
          data: datos,
          backgroundColor: colores,
          borderColor: '#ffffff',
          borderWidth: 2,
          hoverOffset: 5,
          spacing: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      animation: { duration: 700, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 7,
            boxHeight: 7,
            padding: 13,
            color: '#475569',
            font: { family: FUENTE, size: 11.5 },
          },
        },
        tooltip: {
          backgroundColor: '#0d1728',
          titleColor: '#f8fafc',
          bodyColor: '#cbd5e1',
          padding: 11,
          cornerRadius: 9,
          titleFont: { family: FUENTE, size: 12, weight: 600 },
          bodyFont: { family: FUENTE, size: 12 },
          callbacks: {
            label: (contexto: TooltipItem<'doughnut'>) => {
              const valor = Number(contexto.raw ?? 0);
              const totalSerie = (contexto.dataset.data as number[]).reduce((a, b) => a + b, 0);
              const porcentaje = totalSerie > 0 ? ((valor / totalSerie) * 100).toFixed(1) : '0.0';
              return ` ${contexto.label}: ${valor} (${porcentaje}%)`;
            },
          },
        },
      },
    },
  };
}

/** Barras apiladas de defectos por línea y severidad. */
export function configPorLinea(detecciones: Deteccion[]): ChartConfiguration<'bar'> {
  const matriz = new Map<string, Record<Severidad, number>>();
  for (const linea of LINEAS_PRODUCCION) {
    matriz.set(linea, { BAJA: 0, MEDIA: 0, ALTA: 0, CRITICA: 0 });
  }

  for (const deteccion of detecciones) {
    const fila = matriz.get(deteccion.linea_id);
    if (fila) fila[deteccion.severidad] += 1;
  }

  const base = opcionesBase() as ChartOptions<'bar'>;
  const etiquetas = LINEAS_PRODUCCION.map((linea) => etiquetaLinea(linea));

  return {
    type: 'bar',
    data: {
      labels: etiquetas,
      datasets: SEVERIDADES.map((severidad) => ({
        label: severidad.etiqueta,
        data: LINEAS_PRODUCCION.map((linea) => matriz.get(linea)?.[severidad.valor] ?? 0),
        backgroundColor: opcionSeveridad(severidad.valor)?.color ?? '#64748b',
        borderRadius: 5,
        borderSkipped: false,
        maxBarThickness: 46,
      })),
    },
    options: {
      ...base,
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          border: { display: false },
          ticks: { color: '#64748b', font: { family: FUENTE, size: 11.5, weight: 600 } },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: { color: 'rgba(148, 163, 184, 0.16)' },
          border: { display: false },
          ticks: {
            color: '#94a3b8',
            font: { family: FUENTE, size: 10.5 },
            precision: 0,
            padding: 6,
          },
        },
      },
      plugins: {
        ...base.plugins,
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            usePointStyle: true,
            pointStyle: 'rectRounded',
            boxWidth: 8,
            boxHeight: 8,
            padding: 14,
            color: '#475569',
            font: { family: FUENTE, size: 11.5 },
          },
        },
      },
    } as ChartOptions<'bar'>,
  };
}
