'use client';

import { useRef, useState, useSyncExternalStore, useTransition } from 'react';
import { Skeleton } from '@ds';
import { setLessonDone } from '@/lib/actions/courses';
import type { CourseProgressVM, CourseSummaryVM, CredentialVM } from '@/lib/models/course';
import type { LessonModuleVM } from '@/lib/models/lesson';
import { learningOf } from '@/components/course/course-labels';
import { saveDoneLessons, useDoneLessons } from '@/components/course/course-store';
import { AccreditationDialog } from './AccreditationDialog';
import { EvaluationGate, EvaluationStatus } from './EvaluationGate';
import { LessonIndex } from './LessonIndex';
import { LessonPlayer } from './LessonPlayer';

type View = 'bloques' | 'evaluacion';

const subscribeNone = () => () => {};

/* Aula (ficha 14 y 15). Índice a la izquierda, bloque a la derecha. Marcar un bloque es una simulación: queda en la sesión
   del navegador y cuenta para el catálogo y el detalle. La evaluación se abre solo al completar todos los bloques
   (DEC-047), y la acreditación solo si la credencial existe en el servicio (DEC-048). */
export function Classroom({
  userId,
  displayName,
  course,
  modules,
  progress,
  initialView,
  credential,
}: {
  userId: string;
  displayName: string;
  course: CourseSummaryVM;
  modules: LessonModuleVM[];
  progress?: CourseProgressVM;
  initialView: View;
  credential: CredentialVM | null;
}) {
  const [activeId, setActiveId] = useState<string>();
  const [view, setView] = useState<View>(initialView);
  const [dialogOpen, setDialogOpen] = useState(initialView === 'evaluacion');
  const [pending, startTransition] = useTransition();
  /* El estado de la evaluación depende de lo marcado en el navegador: hasta hidratar no se pinta, para no mostrar un bloqueo falso. */
  const hydrated = useSyncExternalStore(subscribeNone, () => true, () => false);
  const evaluationRef = useRef<HTMLButtonElement>(null);

  const doneByCourse = useDoneLessons(userId);
  const sessionDone = doneByCourse[course.slug] ?? [];
  const lessons = modules.flatMap((m) => m.lessons);
  const learning = learningOf(progress, sessionDone);
  const doneIds = new Set([...(progress?.completedIds ?? []), ...sessionDone]);
  const completed = learning?.state === 'completed';
  const firstOpen = lessons.find((l) => !doneIds.has(l.id));

  const found = activeId ? lessons.findIndex((l) => l.id === activeId) : -1;
  /* Sin activo: el primer bloque pendiente; con todo hecho, el último (así la acción es la evaluación, no "Siguiente"). */
  const pendingIndex = lessons.findIndex((l) => !doneIds.has(l.id));
  const index = found >= 0 ? found : pendingIndex >= 0 ? pendingIndex : lessons.length - 1;
  const lesson = lessons[index];
  if (!lesson) return null;

  const next = lessons[index + 1];
  const moduleTitle = modules.find((m) => m.id === lesson.moduleId)?.title ?? '';
  const done = doneIds.has(lesson.id);

  const select = (id: string) => {
    setActiveId(id);
    setView('bloques');
  };

  const markAndNext = () => {
    startTransition(async () => {
      await setLessonDone(course.slug, lesson.id, true);
      saveDoneLessons(userId, doneByCourse, course.slug, [...new Set([...sessionDone, lesson.id])]);
      if (next) setActiveId(next.id);
    });
  };

  const openEvaluation = () => {
    setView('evaluacion');
    setDialogOpen(Boolean(credential && completed));
  };

  /* Cerrar devuelve el foco a la entrada del índice: el disparador puede haber desaparecido (al abrir desde el bloque, o
     al llegar con ?vista=evaluacion no hubo disparador). La entrada siempre está en pantalla. */
  const closeDialog = () => {
    setDialogOpen(false);
    requestAnimationFrame(() => evaluationRef.current?.focus());
  };

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-6">
      <LessonIndex
        course={course}
        modules={modules}
        doneIds={doneIds}
        activeId={lesson.id}
        view={view}
        done={learning?.done ?? doneIds.size}
        total={lessons.length}
        completed={completed}
        onSelect={select}
        onEvaluation={openEvaluation}
        evaluationRef={evaluationRef}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {view === 'bloques' ? (
          <LessonPlayer
            lesson={lesson}
            moduleTitle={moduleTitle}
            position={index + 1}
            total={lessons.length}
            done={done}
            hasPrev={index > 0}
            isLast={!next}
            pending={pending}
            onPrev={() => setActiveId(lessons[index - 1]?.id)}
            onMark={markAndNext}
            onNext={() => setActiveId(next?.id)}
            onEvaluation={openEvaluation}
          />
        ) : !hydrated ? (
          <Skeleton width="100%" height={240} role="status" aria-label="Cargando la evaluación" />
        ) : completed ? (
          <EvaluationStatus
            provider={course.provider}
            grantsCredential={course.grantsCredential}
            credential={credential}
            onOpen={() => setDialogOpen(true)}
          />
        ) : (
          <EvaluationGate
            done={learning?.done ?? 0}
            total={lessons.length}
            onContinue={() => {
              if (firstOpen) setActiveId(firstOpen.id);
              setView('bloques');
            }}
          />
        )}
      </div>

      {credential && completed && dialogOpen ? (
        <AccreditationDialog
          course={course}
          credential={credential}
          displayName={displayName}
          onClose={closeDialog}
        />
      ) : null}
    </div>
  );
}
