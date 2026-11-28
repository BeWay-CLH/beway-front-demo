import type { Metadata } from 'next';
import { NavButton } from '@/components/NavButton';
import { COURSE_ADMIN_STATUSES } from '@/lib/models/course-admin';
import { getAdminCourses, getCoursePublishers } from '@/lib/services/course-admin';
import { CourseAdminList } from './CourseAdminList';

export const metadata: Metadata = { title: 'Cursos · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Cursos de Admin CLH (F-06). La búsqueda, la empresa y el estado viven en la URL (?q=&company=&status=) y el servidor filtra y
   cuenta. Un valor que no existe se ignora. La empresa va por slug, como el catálogo de Talent. */
export default async function AdminCoursesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';
  const status = COURSE_ADMIN_STATUSES.find((s) => s === first(search.status));
  const publishers = await getCoursePublishers();
  const company = publishers.find((p) => p.slug === first(search.company))?.slug ?? '';
  const page = await getAdminCourses({ q, status, company });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Cursos</h1>
          <p className="text-fg-muted">Programas que imparten las empresas. Los datos de esta pantalla son de ejemplo.</p>
        </div>
        <NavButton href="/admin/courses/new" icon="plus" variant="secondary">
          Nuevo curso
        </NavButton>
      </header>
      <CourseAdminList
        items={page.items}
        counts={page.counts}
        publishers={publishers}
        q={q}
        status={status ?? 'all'}
        company={company}
      />
    </div>
  );
}
