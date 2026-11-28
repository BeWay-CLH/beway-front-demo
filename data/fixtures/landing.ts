/* Fixtures de ejemplo de la bienvenida y la guía de estilo. Cifras y logos marcados como ejemplo (TODO(seed)). */

import { logo } from './logo';

export const partnerLogos =['Metrovía', 'Cargo Norte', 'Datalia', 'Nexora', 'Orbital', 'Kairos'].map((n) => ({ src: logo(n, '#1C2541'), alt: n }));

/* ejemplo: cifras ficticias; la bienvenida no las pinta. */
export const homeStats = [
  { value: '1.240', label: 'Perfiles' },
  { value: '86', label: 'Empresas' },
  { value: '18', label: 'Retos abiertos' },
  { value: '42', label: 'Mentores' },
];

export const retos = [
  { id: 1, name: 'Reto de movilidad urbana', org: 'Metrovía', date: '12 nov', state: 'Abierto' },
  { id: 2, name: 'Open innovation en logística', org: 'Cargo Norte', date: '30 nov', state: 'Pendiente' },
  { id: 3, name: 'Talento junior en datos', org: 'Datalia', date: '02 oct', state: 'Cerrado' },
];
