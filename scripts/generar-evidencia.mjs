/**
 * Genera las evidencias SVG del modo demo.
 * Uso: node scripts/generar-evidencia.mjs
 * Salida: public/evidencias/evidencia-01.svg ... evidencia-10.svg
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const salida = resolve(__dirname, '..', 'public', 'evidencias');
mkdirSync(salida, { recursive: true });

function crearRng(semilla) {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TIPOS = [
  'fisura_superficial',
  'fisura_superficial',
  'deformacion',
  'deformacion',
  'porosidad',
  'porosidad',
  'contaminacion',
  'contaminacion',
  'dimension_incorrecta',
  'dimension_incorrecta',
];

const LINEAS = ['LINEA_01', 'LINEA_02', 'LINEA_03'];

function generar(indice) {
  const rng = crearRng(9000 + indice * 137);
  const entre = (min, max) => min + rng() * (max - min);
  const tipo = TIPOS[indice - 1];
  const linea = LINEAS[indice % LINEAS.length];
  const hora = `${String(6 + (indice * 3) % 14).padStart(2, '0')}:${String((indice * 17) % 60).padStart(2, '0')}:${String((indice * 29) % 60).padStart(2, '0')}`;
  const confianza = (0.82 + rng() * 0.16).toFixed(3);

  const cx = entre(300, 640);
  const cy = entre(230, 380);

  let defecto = '';

  if (tipo === 'fisura_superficial') {
    const puntos = [];
    let x = cx - entre(60, 110);
    let y = cy - entre(10, 60);
    puntos.push([x, y]);
    const segmentos = 7;
    for (let i = 1; i <= segmentos; i++) {
      x += entre(14, 34);
      y += entre(-22, 22);
      puntos.push([x, y]);
    }
    const d = puntos.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
    const rama = puntos[3];
    defecto = `
      <g filter="url(#brilloFisura)">
        <path d="${d}" fill="none" stroke="#171c24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#0b0f15" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
        <path d="M${rama[0]} ${rama[1]} l${entre(12, 26).toFixed(1)} ${entre(16, 30).toFixed(1)}" stroke="#1b212a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M${rama[0]} ${rama[1]} l${entre(-22, -8).toFixed(1)} ${entre(18, 34).toFixed(1)}" stroke="#1b212a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      </g>
      <path d="${d}" fill="none" stroke="#f8fafc" stroke-width=".7" opacity=".35" transform="translate(0 1.4)"/>`;
  }

  if (tipo === 'deformacion') {
    defecto = `
      <g>
        <ellipse cx="${cx}" cy="${cy}" rx="${entre(52, 74).toFixed(1)}" ry="${entre(34, 48).toFixed(1)}" fill="url(#abolladura)" opacity=".9"/>
        <ellipse cx="${cx - 8}" cy="${cy - 6}" rx="${entre(20, 28).toFixed(1)}" ry="${entre(12, 17).toFixed(1)}" fill="#4b5563" opacity=".35"/>
        <path d="M${cx - 58} ${cy + 8} q 30 34 78 20" fill="none" stroke="#e5e7eb" stroke-width="2" opacity=".4" stroke-linecap="round"/>
        <path d="M${cx - 44} ${cy + 24} q 28 20 60 12" fill="none" stroke="#111827" stroke-width="1.4" opacity=".35" stroke-linecap="round"/>
      </g>`;
  }

  if (tipo === 'porosidad') {
    const poros = [];
    for (let i = 0; i < 16; i++) {
      const px = cx + entre(-70, 70);
      const py = cy + entre(-46, 46);
      const r = entre(2.2, 7.5);
      poros.push(
        `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="#141a22" opacity="${entre(0.55, 0.9).toFixed(2)}"/>` +
          `<circle cx="${(px - r * 0.25).toFixed(1)}" cy="${(py - r * 0.3).toFixed(1)}" r="${(r * 0.3).toFixed(1)}" fill="#d1d5db" opacity=".35"/>`,
      );
    }
    defecto = `<g>${poros.join('')}</g>`;
  }

  if (tipo === 'contaminacion') {
    const manchas = [];
    for (let i = 0; i < 12; i++) {
      const px = cx + entre(-64, 64);
      const py = cy + entre(-40, 40);
      const r = entre(4, 20);
      manchas.push(
        `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * entre(0.55, 0.9)).toFixed(1)}" fill="#6b5a2e" opacity="${entre(0.18, 0.45).toFixed(2)}"/>`,
      );
    }
    manchas.push(
      `<ellipse cx="${cx}" cy="${cy}" rx="${entre(38, 52).toFixed(1)}" ry="${entre(24, 34).toFixed(1)}" fill="#7a6636" opacity=".22"/>`,
    );
    defecto = `<g>${manchas.join('')}</g>`;
  }

  if (tipo === 'dimension_incorrecta') {
    const y1 = cy - entre(40, 60);
    const y2 = cy + entre(40, 60);
    defecto = `
      <g>
        <path d="M870 ${y1.toFixed(1)} L${entre(800, 824).toFixed(1)} ${(y1 + 8).toFixed(1)} L${entre(812, 830).toFixed(1)} ${cy.toFixed(1)} L${entre(798, 822).toFixed(1)} ${(y2 - 8).toFixed(1)} L870 ${y2.toFixed(1)} Z" fill="#0a1320" stroke="#111827" stroke-width="2"/>
        <path d="M${entre(812, 830).toFixed(1)} ${cy.toFixed(1)} l18 -6" stroke="#e5e7eb" stroke-width="1.4" opacity=".5"/>
        <path d="M760 ${y1.toFixed(1)} h96" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="5 4" opacity=".55"/>
        <path d="M760 ${y2.toFixed(1)} h96" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="5 4" opacity=".55"/>
        <text x="748" y="${cy.toFixed(1)}" text-anchor="end" fill="#7dd3fc" font-family="monospace" font-size="13">± 0.8 mm</text>
      </g>`;
  }

  const rayones = [];
  for (let i = 0; i < 5; i++) {
    const sx = entre(120, 840);
    const sy = entre(110, 500);
    rayones.push(
      `<path d="M${sx.toFixed(0)} ${sy.toFixed(0)} l${entre(18, 70).toFixed(0)} ${entre(-8, 8).toFixed(0)}" stroke="#e5e7eb" stroke-width=".8" opacity="${entre(0.06, 0.18).toFixed(2)}"/>`,
    );
  }

  const lineasCuadricula = [];
  for (let x = 0; x <= 960; x += 48) {
    lineasCuadricula.push(`<path d="M${x} 0V600"/>`);
  }
  for (let y = 0; y <= 600; y += 48) {
    lineasCuadricula.push(`<path d="M0 ${y}H960"/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" width="960" height="600" role="img" aria-label="Evidencia de ${tipo}">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#08111f"/>
      <stop offset=".55" stop-color="#0a1626"/>
      <stop offset="1" stop-color="#060d18"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2=".9" y2="1">
      <stop offset="0" stop-color="#aeb7c4"/>
      <stop offset=".32" stop-color="#8b95a3"/>
      <stop offset=".62" stop-color="#9aa4b2"/>
      <stop offset="1" stop-color="#6c7684"/>
    </linearGradient>
    <linearGradient id="brilloPlaca" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".28"/>
      <stop offset=".35" stop-color="#ffffff" stop-opacity=".04"/>
      <stop offset="1" stop-color="#000000" stop-opacity=".22"/>
    </linearGradient>
    <radialGradient id="abolladura" cx=".4" cy=".35" r=".75">
      <stop offset="0" stop-color="#4b5563"/>
      <stop offset=".6" stop-color="#7c8794"/>
      <stop offset="1" stop-color="#c3cad4"/>
    </radialGradient>
    <radialGradient id="vineta" cx=".5" cy=".45" r=".78">
      <stop offset=".55" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity=".55"/>
    </radialGradient>
    <filter id="brilloFisura" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#000000" flood-opacity=".7"/>
    </filter>
    <filter id="ruido">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="${indice * 7}" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope=".18"/></feComponentTransfer>
    </filter>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="#ffffff" opacity=".025"/>
    </pattern>
  </defs>

  <rect width="960" height="600" fill="url(#fondo)"/>
  <g stroke="#38bdf8" stroke-width=".6" opacity=".13">${lineasCuadricula.join('')}</g>

  <g>
    <rect x="90" y="76" width="780" height="448" rx="20" fill="#050b14" opacity=".55"/>
    <rect x="86" y="72" width="780" height="448" rx="20" fill="url(#metal)"/>
    <rect x="86" y="72" width="780" height="448" rx="20" fill="url(#brilloPlaca)"/>
    <rect x="86" y="72" width="780" height="448" rx="20" fill="#ffffff" filter="url(#ruido)" opacity=".55"/>

    <circle cx="130" cy="116" r="11" fill="#2b3542" opacity=".8"/>
    <circle cx="130" cy="116" r="5" fill="#111827" opacity=".65"/>
    <circle cx="822" cy="116" r="11" fill="#2b3542" opacity=".8"/>
    <circle cx="822" cy="116" r="5" fill="#111827" opacity=".65"/>
    <circle cx="130" cy="476" r="11" fill="#2b3542" opacity=".8"/>
    <circle cx="130" cy="476" r="5" fill="#111827" opacity=".65"/>
    <circle cx="822" cy="476" r="11" fill="#2b3542" opacity=".8"/>
    <circle cx="822" cy="476" r="5" fill="#111827" opacity=".65"/>

    ${rayones.join('')}
    ${defecto}

    <rect x="86" y="72" width="780" height="448" rx="20" fill="none" stroke="#e2e8f0" stroke-opacity=".35" stroke-width="1.4"/>
    <rect x="86" y="72" width="780" height="448" rx="20" fill="url(#vineta)"/>
  </g>

  <g font-family="'Cascadia Code','Consolas',monospace" fill="#cbd5e1">
    <text x="26" y="38" font-size="13" letter-spacing="1.5">CAM · ${linea}</text>
    <text x="934" y="38" font-size="12" text-anchor="end" opacity=".72">2026-11-29 ${hora}</text>
    <text x="26" y="576" font-size="10.5" fill="#64748b" letter-spacing="1">EVIDENCIA · YOLOv8 · 960×600</text>
    <text x="934" y="576" font-size="10.5" text-anchor="end" fill="#64748b">CONF ${confianza}</text>
  </g>

  <g stroke="#38bdf8" stroke-width="2" opacity=".7" fill="none">
    <path d="M20 54V20h34"/>
    <path d="M940 54V20h-34"/>
    <path d="M20 546v34h34"/>
    <path d="M940 546v34h-34"/>
  </g>

  <rect width="960" height="600" fill="url(#scan)"/>
</svg>
`;
}

for (let i = 1; i <= 10; i++) {
  const archivo = resolve(salida, `evidencia-${String(i).padStart(2, '0')}.svg`);
  writeFileSync(archivo, generar(i), 'utf8');
}

console.log(`Generadas 10 evidencias en ${salida}`);
