'use client';

import Link from 'next/link';
import { Button } from '@ds';
import type { CourseProgressVM, CourseSummaryVM } from '@/lib/models/course';
import { ProgressBar } from './ProgressBar';
import { ctaHref, ctaLabel, learningOf, stateLabel } from './course-labels';
import { useDoneLessons } from './course-store';

/* Progreso y acción de un curso en el que la persona está inscrita (ficha 13, lateral). Lee lo marcado en esta sesión,
   así que coincide con el catálogo y el aula. */
export function CourseProgressAction({
  userId,
  course,
  progress,
}: {
  userId: string;
  course: CourseSummaryVM;
  progress: CourseProgressVM;
}) {
  const doneByCourse = useDoneLessons(userId);
  const learning = learningOf(progress, doneByCourse[course.slug] ?? []);
  if (!learning) return null;
  const state = learning.state;
  return (
    <div className="flex flex-col gap-4">
      <ProgressBar percent={learning.percent} label={`${stateLabel[state]}: ${learning.done} de ${learning.total} bloques`} />
      <Button as={Link} href={ctaHref(course.slug, state)} variant="primary" size="lg" fullWidth iconAfter="arrow-right">
        {ctaLabel[state]}
      </Button>
    </div>
  );
}
