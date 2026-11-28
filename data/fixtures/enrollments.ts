/* Inscripciones de ejemplo (BE-027). Datos de ejemplo, TODO(seed): sustituir por las inscripciones reales.
   Lucía tiene un curso en curso (5 de 13 bloques) y otro completado, coherente con su credencial de Visualización de datos.
   Marcos no tiene ninguna, para probar el aula sin inscripción y las pestañas vacías. Los bloques marcados en la sesión
   del navegador se suman en el cliente y no aparecen aquí. */

export type EnrollmentRecord = {
  userId: string;
  courseSlug: string;
  completedLessonIds: string[];
};

export const enrollmentRecords: EnrollmentRecord[] = [
  {
    userId: 'usr-lucia-martin',
    courseSlug: 'sql-para-analisis-de-datos',
    completedLessonIds: ['sql-1-1', 'sql-1-2', 'sql-1-3', 'sql-2-1', 'sql-2-2'],
  },
  {
    userId: 'usr-lucia-martin',
    courseSlug: 'visualizacion-de-datos',
    completedLessonIds: ['viz-1-1', 'viz-1-2', 'viz-2-1', 'viz-2-2', 'viz-3-1', 'viz-3-2'],
  },
];
