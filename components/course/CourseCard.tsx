import Link from 'next/link';
import { Button, Icon } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import type { CourseCardVM } from '@/lib/models/course';
import { ProgressBar } from './ProgressBar';
import { courseMeta, coverClass, ctaHref, ctaLabel, initialsOf, type Learning, startText, stateLabel, statusBadge } from './course-labels';

/* Tarjeta del catálogo (fichas 11 y 12): portada de color de marca con logo, nombre y marca de agua; cuerpo con la
   descripción, el estado y el progreso reales, y una sola acción. La acción va en borde (outline): la pantalla no tiene
   más de un botón navy. */
export function CourseCard({ course, learning }: { course: CourseCardVM; learning?: Learning }) {
  const state = learning?.state ?? 'not-started';
  const badge = statusBadge[course.status];
  const label = ctaLabel[state];
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-card border border-line-subtle bg-surface-card">
      <div className={`relative flex h-39 flex-col justify-between overflow-hidden p-5 text-fg-on-inverse ${coverClass[course.cover]}`}>
        {course.logo ? (
          <span className="relative flex-none self-start rounded-control bg-surface-card p-1.5">
            <img src={course.logo} alt="" className="h-6 w-auto max-w-32 object-contain" />
          </span>
        ) : null}
        <p className="relative font-heading text-h3 leading-tight">{course.provider}</p>
        <span aria-hidden="true" className="pointer-events-none absolute -right-3 -bottom-10 font-heading text-h1 leading-none opacity-10 select-none">
          {initialsOf(course.provider)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-[22px]">
        <div className="flex flex-col gap-1.5">
          <h3 className="font-heading text-h3 text-fg-heading">
            <Link href={`/talent/courses/${course.slug}`} className="transition-control hover:text-fg-accent">
              {course.title}
            </Link>
          </h3>
          <p className="text-xs text-fg-muted">{courseMeta(course)}</p>
          <p className="text-sm text-fg-body">{course.summary}</p>
        </div>

        <div className="mt-auto flex flex-col gap-4 pt-2">
          {learning ? (
            <ProgressBar percent={learning.percent} label={`${stateLabel[state]}: ${learning.done} de ${learning.total} bloques`} />
          ) : null}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-muted">
            <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
            {startText(course) ? <span className="tabular-nums">{startText(course)}</span> : null}
            {course.grantsCredential ? (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="award" size={14} />
                Otorga credencial
              </span>
            ) : null}
          </div>
          <Button as={Link} href={ctaHref(course.slug, state)} variant="outline" fullWidth iconAfter="arrow-right" aria-label={`${label}: ${course.title}`}>
            {label}
          </Button>
        </div>
      </div>
    </li>
  );
}
