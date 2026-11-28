import type { EventVM } from '@/lib/models/dashboard';

/* Datos ficticios, TODO(seed): sustituir por el calendario real de eventos. La pantalla los rotula como "Ejemplo". */
export const eventRecords: EventVM[] = [
  { id: 'evt-foro-datos', title: 'Foro de datos para estudiantes', date: '2026-12-03', place: 'En línea' },
  { id: 'evt-taller-cv', title: 'Taller: tu CV en 30 minutos', date: '2026-12-10', place: 'Valencia' },
  { id: 'evt-demo-day', title: 'Demo day de retos de primavera', date: '2027-01-21', place: 'En línea' },
];
