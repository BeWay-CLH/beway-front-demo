import { formatDate } from '@/lib/format';
import type { CourseCover, CourseFormat, CourseLevel, CourseProgressVM, CourseStatus, CourseSummaryVM } from '@/lib/models/course';

/* Textos y reglas de cursos, compartidos por el catálogo, el detalle, el aula y el inicio. Sin datos ni efectos. */

export const formatLabel: Record<CourseFormat, string> = {
  online: 'En línea',
  hybrid: 'Mixto',
  'in-person': 'Presencial',
};

export const statusLabel: Record<CourseStatus, string> = {
  open: 'Abierto',
  upcoming: 'Próximo',
  closed: 'Cerrado',
};

export const statusBadge: Record<CourseStatus, { label: string; tone: 'success' | 'neutral' }> = {
  open: { label: statusLabel.open, tone: 'success' },
  upcoming: { label: statusLabel.upcoming, tone: 'neutral' },
  closed: { label: statusLabel.closed, tone: 'neutral' },
};

export const levelLabel: Record<CourseLevel, string> = {
  intro: 'Nivel inicial',
  intermediate: 'Nivel intermedio',
  advanced: 'Nivel avanzado',
};

/* Portada de color de marca. Clases fijas para que Tailwind las genere; los colores son tokens `brand-*`. */
export const coverClass: Record<CourseCover, string> = {
  dark: 'bg-brand-dark',
  navy: 'bg-brand-navy',
  'navy-600': 'bg-brand-navy-600',
  'navy-400': 'bg-brand-navy-400',
};

/* "Empieza el 3 nov 2026" / "Empezó el 7 sept 2026". Sin fecha, no se escribe nada. */
export function startText(c: Pick<CourseSummaryVM, 'startsAt' | 'status'>): string | undefined {
  if (!c.startsAt) return undefined;
  return `${c.status === 'closed' ? 'Empezó' : 'Empieza'} el ${formatDate(c.startsAt)}`;
}

/* "Datalia, en línea y 8 semanas" para una línea de apoyo. */
export const courseMeta = (c: Pick<CourseSummaryVM, 'provider' | 'format' | 'durationLabel'>) =>
  `${c.provider}, ${formatLabel[c.format].toLowerCase()} y ${c.durationLabel}`;

/* Estado de la persona en un curso (DEC-046). "Sin iniciar" es no tener inscripción. */
export type LearningState = 'not-started' | 'in-progress' | 'completed';

export type Learning = { state: Exclude<LearningState, 'not-started'>; done: number; total: number; percent: number };

export const stateLabel: Record<LearningState, string> = {
  'not-started': 'Sin iniciar',
  'in-progress': 'En curso',
  completed: 'Completada',
};

/* `sessionIds` son los bloques que la persona marcó en esta sesión del navegador; se suman al progreso del servidor.
   Sin inscripción no hay progreso y devuelve `undefined`. */
export function learningOf(progress: CourseProgressVM | undefined, sessionIds: string[]): Learning | undefined {
  if (!progress) return undefined;
  const done = new Set([...progress.completedIds, ...sessionIds]).size;
  const total = progress.total;
  const completed = total > 0 && done >= total;
  return {
    state: completed ? 'completed' : 'in-progress',
    done,
    total,
    percent: total > 0 ? Math.round((done / total) * 100) : 0,
  };
}

/* Una sola acción por estado. "Ver certificación" lleva a la evaluación del aula, que solo muestra acreditación si existe. */
export const ctaLabel: Record<LearningState, string> = {
  'not-started': 'Explorar certificación',
  'in-progress': 'Continuar aprendizaje',
  completed: 'Ver certificación',
};

export const ctaHref = (slug: string, state: LearningState) =>
  state === 'in-progress'
    ? `/talent/courses/${slug}/aula`
    : state === 'completed'
      ? `/talent/courses/${slug}/aula?vista=evaluacion`
      : `/talent/courses/${slug}`;

/* "Orbital Labs" → "OL"; "Metrovía" → "M". Para la marca de agua de la portada. */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');
