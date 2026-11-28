import type { CourseAdminDetailVM } from '@/lib/models/course-admin';

/* Datos ficticios: borradores de curso del backoffice de Admin CLH (F-06). La demo lo rotula como "Datos de ejemplo". Los
   publicados y cerrados salen de data/fixtures/courses.ts; aquí solo el borrador, que no aparece en el catálogo de Talent.
   TODO(seed): los borradores no existen en el backend hasta BE-019. */

export const draftCourseRecords: CourseAdminDetailVM[] = [
  {
    id: 'crs-clh-curriculum',
    title: 'Un currículum que se lee en dos minutos',
    summary: 'Escribe un currículum claro, con tus logros y sin relleno, para tus primeras candidaturas.',
    companySlug: 'clh',
    cover: 'navy-400',
    format: 'online',
    durationLabel: '3 semanas',
    level: 'intro',
    startsAt: '2026-12-08',
    topics: ['Empleo', 'Comunicación'],
    status: 'draft',
    description:
      'Un taller corto para pasar de una lista de tareas a un currículum que cuenta lo que sabes hacer. Trabajas con tu propio material.',
    outcomes: ['Elegir los logros que de verdad importan.', 'Adaptar el currículum a una oferta concreta.'],
    requirements: ['Tener un borrador de currículum, aunque sea básico.'],
    syllabus: [
      { title: 'Qué busca quien lee', durationLabel: '1 semana' },
      { title: 'Logros y pruebas', durationLabel: '1 semana' },
      { title: 'Adaptar y revisar', durationLabel: '1 semana' },
    ],
    grantsCredential: false,
    enrollment: { kind: 'interest-only' },
  },
];
