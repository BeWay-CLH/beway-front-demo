import type { Metadata } from 'next';
import { CourseCatalog } from '@/components/course/CourseCatalog';
import { requireSession } from '@/lib/session';
import { getCourseCards, getCourseCompanies } from '@/lib/services/courses';

export const metadata: Metadata = { title: 'Certificaciones · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Certificaciones (fichas 11 y 12). La búsqueda (?q=) y la empresa (?company=) viven en la URL y las resuelve el servidor;
   las pestañas y el progreso de esta sesión, el catálogo. Una empresa que no tiene programas se ignora. */
export default async function CoursesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const session = await requireSession();
  const search = await searchParams;
  const query = first(search.q)?.trim() ?? '';
  const companies = await getCourseCompanies();
  const requested = first(search.company) ?? '';
  const company = companies.some((c) => c.slug === requested) ? requested : '';
  const courses = await getCourseCards(session.userId, { company: company || undefined, q: query || undefined });

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <CourseCatalog userId={session.userId} courses={courses} companies={companies} query={query} company={company} />
    </div>
  );
}
