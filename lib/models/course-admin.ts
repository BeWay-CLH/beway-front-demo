/* View Models del editor de cursos de Admin CLH (F-06, BE-019). Los campos son los de lib/models/course, para que Talent los lea
   sin adaptarlos. Un curso describe un programa; la credencial la emite el emisor, no el curso (DEC-010). */
import type { CourseCover, CourseDetailVM, CourseFormat, CourseLevel } from './course';
import { tempId } from './survey-admin';

export type CourseAdminStatus = 'draft' | 'published' | 'closed';

export const COURSE_ADMIN_STATUSES: CourseAdminStatus[] = ['draft', 'published', 'closed'];

export type CourseAdminRowVM = {
  id: string;
  title: string;
  /* Nombre de la empresa que lo imparte; "Sin empresa" si aún no tiene. */
  company: string;
  format: CourseFormat;
  status: CourseAdminStatus;
  startsAt?: string;
};

export type CourseAdminDetailVM = {
  id: string;
  title: string;
  summary: string;
  /* Slug de la empresa que lo imparte, como en el catálogo de cursos. `null` = todavía sin elegir. */
  companySlug: string | null;
  cover: CourseCover;
  format: CourseFormat;
  durationLabel: string;
  level?: CourseLevel;
  startsAt?: string;
  topics: string[];
  status: CourseAdminStatus;
  description: string;
  outcomes: string[];
  requirements: string[];
  syllabus: { title: string; durationLabel?: string }[];
  grantsCredential: boolean;
  enrollment: CourseDetailVM['enrollment'];
};

export type CourseAdminFilter = { q?: string; status?: CourseAdminStatus; company?: string };

/* `counts` cuenta por estado con la búsqueda y la empresa aplicadas. */
export type CourseAdminPageVM = {
  items: CourseAdminRowVM[];
  counts: Record<CourseAdminStatus | 'all', number>;
};

export type CoursePublisherVM = { slug: string; name: string };

/* Un error por apartado o campo: `key` identifica el campo (`title`, `syllabus-2`…) y el editor lo marca. */
export type CourseAdminError = { key: string; message: string };

export function courseErrors(c: CourseAdminDetailVM): CourseAdminError[] {
  const errors: CourseAdminError[] = [];
  if (!c.title.trim()) errors.push({ key: 'title', message: 'El título es obligatorio.' });
  if (!c.summary.trim()) errors.push({ key: 'summary', message: 'El resumen es obligatorio.' });
  if (!c.companySlug) errors.push({ key: 'company', message: 'Elige la empresa que lo imparte.' });
  if (!c.durationLabel.trim()) errors.push({ key: 'duration', message: 'Indica la duración, por ejemplo "8 semanas".' });
  if (c.syllabus.length === 0) errors.push({ key: 'syllabus', message: 'Añade al menos un apartado al temario.' });
  c.syllabus.forEach((s, i) => {
    if (!s.title.trim()) errors.push({ key: `syllabus-${i}`, message: 'Cada apartado del temario necesita un título.' });
  });
  if (c.outcomes.some((o) => !o.trim())) errors.push({ key: 'outcomes', message: 'Quita los resultados vacíos.' });
  if (c.requirements.some((r) => !r.trim())) errors.push({ key: 'requirements', message: 'Quita los requisitos vacíos.' });
  if (c.enrollment.kind === 'external' && !/^https:\/\/\S+$/.test(c.enrollment.url)) {
    errors.push({ key: 'enrollment', message: 'El enlace de inscripción debe empezar por https://.' });
  }
  return errors;
}

/* Curso nuevo: sin empresa hasta elegirla, sin temario, en borrador. */
export function emptyCourse(companySlug: string | null): CourseAdminDetailVM {
  return {
    id: tempId('crs'),
    title: '',
    summary: '',
    companySlug,
    cover: 'navy',
    format: 'online',
    durationLabel: '',
    topics: [],
    status: 'draft',
    description: '',
    outcomes: [],
    requirements: [],
    syllabus: [],
    grantsCredential: false,
    enrollment: { kind: 'interest-only' },
  };
}
