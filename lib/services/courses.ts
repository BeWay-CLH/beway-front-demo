import { courseRecords } from '@/data/fixtures/courses';
import type { Simulated } from '@/lib/models/common';
import type { CourseCardVM, CourseCompanyVM, CourseDetailVM, CourseFilter, CourseSummaryVM } from '@/lib/models/course';
import { getCompanyRefs } from '@/lib/services/companies';
import { getEnrolledProgress } from '@/lib/services/lessons';

/* Única puerta a los datos de cursos. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4). */

/* Minúsculas y sin tildes: "Metrovía" responde a "metrovia". */
const norm = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/* Logo de cada empresa publicada, por slug. Un programa de una empresa en borrador sale sin logo. */
async function logosBySlug(): Promise<Record<string, string>> {
  const refs = Object.values(await getCompanyRefs());
  return Object.fromEntries(refs.flatMap((r) => (r.logo ? [[r.slug, r.logo]] : [])));
}

function toSummary(r: CourseDetailVM, logos: Record<string, string>): CourseSummaryVM {
  const { id, slug, title, summary, provider, companySlug, cover, format, durationLabel, level, status, startsAt, topics, grantsCredential } = r;
  const logo = companySlug ? logos[companySlug] : undefined;
  return { id, slug, title, summary, provider, companySlug, cover, logo, format, durationLabel, level, status, startsAt, topics, grantsCredential };
}

/* Abiertos primero (por fecha de inicio), luego próximos y al final los cerrados. */
const ORDER = { open: 0, upcoming: 1, closed: 2 } as const;
const byRelevance = (a: CourseSummaryVM, b: CourseSummaryVM) =>
  ORDER[a.status] - ORDER[b.status] || (a.startsAt ?? '').localeCompare(b.startsAt ?? '');

/* Catálogo (BE-013). Filtra por formato, estado, empresa (`company`) y búsqueda (`q`) en servidor. */
export async function getCourses(filter: CourseFilter = {}): Promise<CourseSummaryVM[]> {
  const logos = await logosBySlug();
  const q = filter.q?.trim() ? norm(filter.q.trim()) : '';
  return courseRecords
    .filter(
      (r) =>
        (!filter.format || r.format === filter.format) &&
        (!filter.status || r.status === filter.status) &&
        (!filter.company || r.companySlug === filter.company) &&
        (!q || norm(`${r.title} ${r.summary} ${r.provider}`).includes(q)),
    )
    .map((r) => toSummary(r, logos))
    .sort(byRelevance);
}

/* Catálogo con el progreso de la persona (BE-026). Solo lleva progreso si está inscrita (DEC-046). */
export async function getCourseCards(userId: string, filter: CourseFilter = {}): Promise<CourseCardVM[]> {
  const [courses, progress] = await Promise.all([getCourses(filter), getEnrolledProgress(userId)]);
  return courses.map((c) => ({ ...c, progress: progress[c.slug] }));
}

/* Empresas con algún programa, para el selector "Todas las empresas". */
export async function getCourseCompanies(): Promise<CourseCompanyVM[]> {
  const bySlug = new Map<string, string>();
  for (const r of courseRecords) if (r.companySlug && !bySlug.has(r.companySlug)) bySlug.set(r.companySlug, r.provider);
  return [...bySlug].map(([slug, name]) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/* Detalle (BE-014). `null` = no existe → notFound(). */
export async function getCourseBySlug(slug: string): Promise<CourseDetailVM | null> {
  const r = courseRecords.find((c) => c.slug === slug);
  if (!r) return null;
  const logos = await logosBySlug();
  return { ...r, logo: r.companySlug ? logos[r.companySlug] : undefined };
}

/* "Me interesa" simulado: no guarda nada (DEC-006). */
export async function setCourseInterest(_userId: string, _courseId: string, _interested: boolean): Promise<Simulated> {
  return { simulated: true };
}
