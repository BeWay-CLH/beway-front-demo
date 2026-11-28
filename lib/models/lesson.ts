import type { CourseProgressVM } from './course';

/* View Models del aula (BE-028). Un bloque es una lección del curso; su estado (hecho, activo, pendiente) se calcula en el
   cliente con el progreso del servidor y lo marcado en la sesión (DEC-046). */

export type LessonKind = 'video' | 'text';

export type LessonVM = {
  id: string;
  moduleId: string;
  title: string;
  kind: LessonKind;
  durationMin: number;
  description: string;
  /* Solo nombres: ningún recurso tiene URL real todavía. */
  resources: string[];
};

export type LessonModuleVM = {
  id: string;
  title: string;
  lessons: LessonVM[];
};

export type ClassroomVM = {
  modules: LessonModuleVM[];
  /* Sin inscripción no hay progreso: el aula lo explica en lugar de mostrar bloques. */
  progress?: CourseProgressVM;
};
