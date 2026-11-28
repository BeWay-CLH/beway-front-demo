import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@ds';
import { Classroom } from '@/components/course/aula/Classroom';
import { NavButton } from '@/components/NavButton';
import { PageState } from '@/components/PageState';
import { talentHome } from '@/lib/routes';
import { requireSession } from '@/lib/session';
import { getCourseBySlug } from '@/lib/services/courses';
import { getCourseCredential } from '@/lib/services/credentials';
import { getClassroom } from '@/lib/services/lessons';

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: 'Aula · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Aula del curso (fichas 14 y 15). Solo para quien está inscrita: si no, lo explica y lleva al detalle. `?vista=evaluacion`
   abre la evaluación y acreditación, que es a donde lleva "Ver certificación". */
export default async function ClassroomPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Search>;
}) {
  const { slug } = await params;
  const search = await searchParams;
  const session = await requireSession();
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const classroom = await getClassroom(session.userId, slug);
  const enrolled = classroom.progress !== undefined && classroom.modules.length > 0;
  const view = first(search.vista) === 'evaluacion' ? 'evaluacion' : 'bloques';
  const credential = enrolled ? await getCourseCredential(session.userId, slug) : null;

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-6 px-4 py-8 md:px-6 md:py-10">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Inicio', href: talentHome },
          { label: 'Certificaciones', href: '/talent/courses' },
          { label: course.title, href: `/talent/courses/${slug}` },
          { label: 'Aula' },
        ]}
      />
      {enrolled ? (
        <Classroom
          userId={session.userId}
          displayName={session.displayName}
          course={course}
          modules={classroom.modules}
          progress={classroom.progress}
          initialView={view}
          credential={credential}
        />
      ) : (
        <PageState
          kind="forbidden"
          title="Esta aula es para quien está inscrito."
          description="Todavía no tienes este programa en marcha. En su ficha verás qué incluye y cómo empezar."
          action={
            <NavButton href={`/talent/courses/${slug}`} variant="outline" iconAfter="arrow-right">
              Ver el curso
            </NavButton>
          }
        />
      )}
    </div>
  );
}
