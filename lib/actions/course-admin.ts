'use server';

import { type CourseAdminDetailVM, courseErrors } from '@/lib/models/course-admin';
import { hasRole, requireSession } from '@/lib/session';
import { closeCourse, getAdminCourse, publishCourse, saveCourseDraft } from '@/lib/services/course-admin';

/* Escrituras de cursos (F-06). Solo Admin CLH: el rol se comprueba aquí, no solo en el layout (BE-003). Todas devuelven una
   simulación (DEC-006). La frontera vuelve a leer lo guardado (BE-062): el estado lo decide el servidor. Motivos: not-found,
   conflict e invalid-course (DEC-073). */

async function requireAdmin() {
  const session = await requireSession();
  if (!hasRole(session, 'admin')) throw new Error('forbidden');
}

/* Lo guardado manda. Un borrador nuevo aún no existe en el servidor (BE-019): se acepta solo como borrador. */
async function currentOf(course: CourseAdminDetailVM): Promise<CourseAdminDetailVM> {
  const stored = await getAdminCourse(course.id);
  if (stored) return stored;
  if (course.status !== 'draft') throw new Error('not-found');
  return course;
}

export async function saveCourse(course: CourseAdminDetailVM) {
  await requireAdmin();
  const current = await currentOf(course);
  if (current.status !== course.status) throw new Error('conflict');
  if (courseErrors(course).length > 0) throw new Error('invalid-course');
  return saveCourseDraft(course);
}

export async function publishCourseAction(course: CourseAdminDetailVM) {
  await requireAdmin();
  const current = await currentOf(course);
  if (current.status !== 'draft') throw new Error('conflict');
  if (courseErrors(course).length > 0) throw new Error('invalid-course');
  return publishCourse(course.id);
}

export async function closeCourseAction(courseId: string) {
  await requireAdmin();
  const current = await getAdminCourse(courseId);
  if (!current) throw new Error('not-found');
  if (current.status !== 'published') throw new Error('conflict');
  return closeCourse(courseId);
}
