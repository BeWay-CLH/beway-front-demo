'use server';

import { requireSession } from '@/lib/session';
import { setCourseInterest } from '@/lib/services/courses';
import { setLessonProgress } from '@/lib/services/lessons';

/* Marcar o quitar el interés en un curso. Pasa por el servicio y siempre devuelve una simulación en la demo (DEC-006). */
export async function setInterest(courseId: string, interested: boolean) {
  const session = await requireSession();
  return setCourseInterest(session.userId, courseId, interested);
}

/* Marcar o desmarcar un bloque del aula (BE-028). Simulado: el cliente lo guarda en la sesión del navegador. */
export async function setLessonDone(courseSlug: string, lessonId: string, done: boolean) {
  const session = await requireSession();
  return setLessonProgress(session.userId, courseSlug, lessonId, done);
}
