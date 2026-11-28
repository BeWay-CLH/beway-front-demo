import { enrollmentRecords } from '@/data/fixtures/enrollments';
import { lessonModuleRecords } from '@/data/fixtures/lessons';
import type { Simulated } from '@/lib/models/common';
import type { CourseProgressVM } from '@/lib/models/course';
import type { ClassroomVM, LessonModuleVM } from '@/lib/models/lesson';

/* Aula y progreso (BE-026..028). Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4).
   El progreso existe solo con inscripción (DEC-046): sin ella el aula no muestra bloques. */

const modulesOf = (slug: string): LessonModuleVM[] =>
  lessonModuleRecords
    .filter((m) => m.courseSlug === slug)
    .map((m) => ({ id: m.id, title: m.title, lessons: m.lessons.map((l) => ({ ...l, moduleId: m.id })) }));

const lessonCount = (slug: string) =>
  lessonModuleRecords.filter((m) => m.courseSlug === slug).reduce((n, m) => n + m.lessons.length, 0);

/* Módulos del curso y, si la persona está inscrita, sus bloques ya marcados en servidor (BE-028). */
export async function getClassroom(userId: string, slug: string): Promise<ClassroomVM> {
  const enrollment = enrollmentRecords.find((e) => e.userId === userId && e.courseSlug === slug);
  return {
    modules: modulesOf(slug),
    progress: enrollment ? { total: lessonCount(slug), completedIds: enrollment.completedLessonIds } : undefined,
  };
}

/* Progreso de todos los cursos en los que la persona está inscrita, por slug (BE-027). */
export async function getEnrolledProgress(userId: string): Promise<Record<string, CourseProgressVM>> {
  return Object.fromEntries(
    enrollmentRecords
      .filter((e) => e.userId === userId)
      .map((e) => [e.courseSlug, { total: lessonCount(e.courseSlug), completedIds: e.completedLessonIds }]),
  );
}

/* Marcar un bloque: simulado. Nada llega a servidor; el cliente lo guarda en la sesión del navegador (DEC-006). */
export async function setLessonProgress(_userId: string, _courseSlug: string, _lessonId: string, _done: boolean): Promise<Simulated> {
  return { simulated: true };
}
