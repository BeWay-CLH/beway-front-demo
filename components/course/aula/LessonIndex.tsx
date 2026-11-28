import type { RefObject } from 'react';
import { Icon } from '@ds';
import { ProgressBar } from '@/components/course/ProgressBar';
import type { CourseSummaryVM } from '@/lib/models/course';
import type { LessonModuleVM } from '@/lib/models/lesson';

/* Índice del aula (ficha 14): empresa, programa, progreso y bloques numerados por módulo. El bloque hecho lleva check teal,
   el activo fondo teal claro y los pendientes un play. Al final, la entrada de evaluación y acreditación. En móvil va debajo
   del bloque para que la lección se vea al entrar; en escritorio, a la izquierda. */
export function LessonIndex({
  course,
  modules,
  doneIds,
  activeId,
  view,
  done,
  total,
  completed,
  onSelect,
  onEvaluation,
  evaluationRef,
}: {
  course: CourseSummaryVM;
  modules: LessonModuleVM[];
  doneIds: Set<string>;
  activeId: string;
  view: 'bloques' | 'evaluacion';
  done: number;
  total: number;
  completed: boolean;
  onSelect: (id: string) => void;
  onEvaluation: () => void;
  evaluationRef: RefObject<HTMLButtonElement | null>;
}) {
  const order = new Map(modules.flatMap((m) => m.lessons).map((l, i) => [l.id, i + 1]));
  return (
    <nav
      aria-label="Índice del curso"
      className="order-last flex w-full flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-5 md:order-first md:w-[296px] md:flex-none"
    >
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-fg-muted">{course.provider}</p>
        <h1 className="text-h3 font-heading text-fg-heading">{course.title}</h1>
      </div>
      <ProgressBar percent={total > 0 ? Math.round((done / total) * 100) : 0} label={`${done} de ${total} bloques`} />

      <ol className="flex flex-col gap-5">
        {modules.map((m, mi) => (
          <li key={m.id} className="flex flex-col gap-2">
            <p className="text-xs font-semibold text-fg-muted">{`Módulo ${mi + 1}. ${m.title}`}</p>
            <ul className="flex flex-col gap-1">
              {m.lessons.map((l) => {
                const isDone = doneIds.has(l.id);
                const isActive = view === 'bloques' && l.id === activeId;
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => onSelect(l.id)}
                      className={`transition-control flex w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm ${
                        isActive ? 'bg-surface-accent-subtle text-fg-heading' : 'text-fg-body hover:bg-surface-sunken'
                      }`}
                    >
                      <span className="flex-none">
                        <Icon name={isDone ? 'check' : 'play'} size={16} className={isDone ? 'text-fg-accent' : 'text-fg-muted'} />
                      </span>
                      <span className="min-w-0 flex-1">{`${order.get(l.id)}. ${l.title}`}</span>
                      <span className="flex-none text-xs text-fg-muted">{`${l.durationMin} min`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      <button
        ref={evaluationRef}
        type="button"
        aria-current={view === 'evaluacion' ? 'step' : undefined}
        onClick={onEvaluation}
        className={`transition-control flex w-full items-center gap-3 rounded-control border-t border-line-subtle px-3 pt-4 text-left text-sm ${
          view === 'evaluacion' ? 'text-fg-heading' : 'text-fg-body hover:text-fg-heading'
        }`}
      >
        <span className="flex-none text-fg-muted">
          <Icon name={completed ? 'award' : 'lock'} size={16} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold">Evaluación y acreditación</span>
          <span className="text-xs text-fg-muted">{completed ? 'Disponible' : `Se abre al completar los ${total} bloques`}</span>
        </span>
      </button>
    </nav>
  );
}
