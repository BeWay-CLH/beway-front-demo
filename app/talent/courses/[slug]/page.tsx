import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Breadcrumbs, Button, Icon } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import { CourseInterest } from '@/components/course/CourseInterest';
import { CourseJourney } from '@/components/course/CourseJourney';
import { CourseProgressAction } from '@/components/course/CourseProgressAction';
import { coverClass, formatLabel, levelLabel, statusBadge } from '@/components/course/course-labels';
import { formatDate } from '@/lib/format';
import { talentHome } from '@/lib/routes';
import { requireSession } from '@/lib/session';
import { getCourseBySlug } from '@/lib/services/courses';
import { getClassroom } from '@/lib/services/lessons';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return {
    title: course ? `${course.title} · BeWay` : 'Certificación no encontrada · BeWay',
    description: course?.summary,
    robots: { index: false },
  };
}

/* Sección de la columna principal: título y cuerpo, separadas por una línea fina. */
function Block({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-4 border-t border-line-subtle py-8 first:border-t-0 first:pt-0">
      <h2 className="text-h3 font-heading text-fg-heading">{title}</h2>
      {children}
    </section>
  );
}

/* Detalle de certificación (ficha 13): hero con el color de marca, la columna principal con lo que te llevas, el recorrido
   y el perfil; y a la derecha el lateral de decisión. En móvil va primero la columna principal. Sin progreso ni evaluación
   inventados: el progreso sale solo si hay inscripción. Un slug que no existe da 404 dentro del espacio. */
export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const session = await requireSession();
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const classroom = await getClassroom(session.userId, slug);
  const badge = statusBadge[course.status];

  const facts: [string, string][] = [
    ['Institución', course.provider],
    ['Duración', course.durationLabel],
    ['Modalidad', formatLabel[course.format]],
    ...(course.level ? [['Nivel', levelLabel[course.level]] as [string, string]] : []),
    ...(classroom.modules.length > 0 ? [['Evaluación', 'Se abre al completar los bloques'] as [string, string]] : []),
    ...(course.startsAt
      ? [[course.status === 'closed' ? 'Empezó' : 'Empieza', formatDate(course.startsAt)] as [string, string]]
      : []),
  ];

  const profileText = course.grantsCredential
    ? `Otorga una credencial que emite ${course.provider}. Cuando la tengas, aparecerá en tus credenciales.`
    : 'Este programa no otorga credencial, así que no aparecerá en tus credenciales.';

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-6 px-4 py-8 md:px-6 md:py-10">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[{ label: 'Inicio', href: talentHome }, { label: 'Certificaciones', href: '/talent/courses' }, { label: course.title }]}
      />

      <section className={`flex flex-col gap-6 overflow-hidden rounded-card p-6 text-fg-on-inverse md:p-[38px] ${coverClass[course.cover]}`}>
        <div className="flex items-center justify-between gap-4">
          {course.logo ? (
            <span className="flex-none rounded-control bg-surface-card p-1.5">
              <img src={course.logo} alt="" className="h-8 w-auto max-w-40 object-contain" />
            </span>
          ) : (
            <span />
          )}
          <span className="text-sm text-fg-on-inverse">Certificaciones en Beway</span>
        </div>
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="text-h2 font-heading text-fg-on-inverse md:text-h1">{course.title}</h1>
          <p className="text-fg-on-inverse">{course.summary}</p>
        </div>
        <div>
          <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
        </div>
      </section>

      <div className="grid gap-[25px] md:grid-cols-[minmax(0,1fr)_335px] md:items-start">
        <div className="flex min-w-0 flex-col">
          <Block title="Lo que te llevas.">
            <p className="max-w-prose text-fg-body">{course.description}</p>
            <ul className="flex flex-col gap-3">
              {course.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-3 text-fg-body">
                  <span className="mt-0.5 flex-none text-fg-muted">
                    <Icon name="check" size={16} />
                  </span>
                  {o}
                </li>
              ))}
            </ul>
            {course.requirements.length > 0 ? (
              <p className="text-sm text-fg-muted">{`Antes de empezar: ${course.requirements.join(' ')}`}</p>
            ) : null}
          </Block>

          <Block id="recorrido" title="Tu recorrido de aprendizaje.">
            <CourseJourney syllabus={course.syllabus} modules={classroom.modules} />
          </Block>

          <Block title="Cómo se refleja en tu perfil.">
            <p className="flex max-w-prose items-start gap-3 text-fg-body">
              <span className="mt-0.5 flex-none text-fg-muted">
                <Icon name="award" size={16} />
              </span>
              {profileText}
            </p>
          </Block>
        </div>

        <aside
          aria-labelledby="facts-title"
          className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6 md:sticky md:top-36"
        >
          <h2 id="facts-title" className="text-h3 font-heading text-fg-heading">
            Datos del curso
          </h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-fg-muted">{label}</dt>
                <dd className="text-fg-body">{value}</dd>
              </div>
            ))}
          </dl>
          {classroom.progress ? (
            <CourseProgressAction userId={session.userId} course={course} progress={classroom.progress} />
          ) : (
            <CourseInterest courseId={course.id} courseTitle={course.title} userId={session.userId} status={course.status} />
          )}
          <Button as="a" href="#recorrido" variant="ghost" iconAfter="arrow-right" className="-ml-4 self-start">
            Ver la ficha y el programa
          </Button>
        </aside>
      </div>
    </div>
  );
}
