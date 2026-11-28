import { draftCourseRecords } from '@/data/fixtures/course-admin';
import { courseRecords } from '@/data/fixtures/courses';
import type { Simulated } from '@/lib/models/common';
import type { CourseDetailVM } from '@/lib/models/course';
import {
  type CourseAdminDetailVM,
  type CourseAdminFilter,
  type CourseAdminPageVM,
  type CourseAdminRowVM,
  type CourseAdminStatus,
  type CoursePublisherVM,
} from '@/lib/models/course-admin';
import { getAdminCompanies } from './editorial';

/* Única puerta al backoffice de cursos (BE-019). Lee los publicados de data/fixtures/courses.ts sin modificarlos y añade los
   borradores. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4). */

const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/* Empresas que pueden impartir cursos: todas las de la base, también las que están en borrador. */
export async function getCoursePublishers(): Promise<CoursePublisherVM[]> {
  const { items } = await getAdminCompanies();
  return items.map((c) => ({ slug: c.slug, name: c.name }));
}

/* Un curso publicado o cerrado del fixture público. Abiertos y próximos son "publicados": la fecha de inicio los separa en Talent. */
const statusOf = (r: CourseDetailVM): CourseAdminStatus => (r.status === 'closed' ? 'closed' : 'published');

function allCourses(): CourseAdminDetailVM[] {
  const published = courseRecords.map(
    (r): CourseAdminDetailVM => ({
      id: r.id,
      title: r.title,
      summary: r.summary,
      companySlug: r.companySlug,
      cover: r.cover,
      format: r.format,
      durationLabel: r.durationLabel,
      level: r.level,
      startsAt: r.startsAt,
      topics: r.topics,
      status: statusOf(r),
      description: r.description,
      outcomes: r.outcomes,
      requirements: r.requirements,
      syllabus: r.syllabus,
      grantsCredential: r.grantsCredential,
      enrollment: r.enrollment,
    }),
  );
  return [...draftCourseRecords, ...published];
}

/* Listado (F-06): búsqueda por título, resumen o empresa; empresa y estado. Los contadores ignoran el estado. */
export async function getAdminCourses({ q = '', status, company }: CourseAdminFilter = {}): Promise<CourseAdminPageVM> {
  const names = new Map((await getCoursePublishers()).map((p) => [p.slug, p.name]));
  const nameOf = (slug: string | null) => (slug ? names.get(slug) : undefined) ?? 'Sin empresa';
  const term = fold(q.trim());
  const shown = allCourses()
    .filter(
      (c) =>
        (!company || c.companySlug === company) &&
        (!term || fold(`${c.title} ${c.summary} ${nameOf(c.companySlug)}`).includes(term)),
    )
    .map(
      (c): CourseAdminRowVM => ({
        id: c.id,
        title: c.title,
        company: nameOf(c.companySlug),
        format: c.format,
        status: c.status,
        startsAt: c.startsAt,
      }),
    );
  const counts = { all: shown.length, draft: 0, published: 0, closed: 0 };
  for (const r of shown) counts[r.status] += 1;
  return { items: status ? shown.filter((r) => r.status === status) : shown, counts };
}

/* Editor de un curso por id (F-06). `null` = no existe → notFound(). */
export async function getAdminCourse(id: string): Promise<CourseAdminDetailVM | null> {
  return allCourses().find((c) => c.id === id) ?? null;
}

/* Escrituras simuladas: no cambian ningún dato (DEC-006, DEC-073). Los contratos ya son los definitivos. */
export async function saveCourseDraft(_course: CourseAdminDetailVM): Promise<Simulated> {
  return { simulated: true };
}

export async function publishCourse(_courseId: string): Promise<Simulated> {
  return { simulated: true };
}

export async function closeCourse(_courseId: string): Promise<Simulated> {
  return { simulated: true };
}
