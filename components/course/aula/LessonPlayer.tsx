import { Button, Icon } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import type { LessonVM } from '@/lib/models/lesson';

/* Bloque activo (ficha 14): reproductor de ejemplo, sin vídeo ni reproducción real (TODO(seed): vídeo del curso), y debajo
   el texto de la lección, sus recursos y la continuidad. Los recursos no tienen URL: "Ver recurso" queda apagado. */
export function LessonPlayer({
  lesson,
  moduleTitle,
  position,
  total,
  done,
  hasPrev,
  isLast,
  pending,
  onPrev,
  onMark,
  onNext,
  onEvaluation,
}: {
  lesson: LessonVM;
  moduleTitle: string;
  position: number;
  total: number;
  done: boolean;
  hasPrev: boolean;
  isLast: boolean;
  pending: boolean;
  onPrev: () => void;
  onMark: () => void;
  onNext: () => void;
  onEvaluation: () => void;
}) {
  const primary = !done ? (
    <Button variant="primary" iconAfter="arrow-right" disabled={pending} onClick={onMark}>
      Marcar bloque y continuar
    </Button>
  ) : isLast ? (
    <Button variant="primary" iconAfter="arrow-right" onClick={onEvaluation}>
      Ver evaluación y acreditación
    </Button>
  ) : (
    <Button variant="primary" iconAfter="arrow-right" onClick={onNext}>
      Siguiente bloque
    </Button>
  );

  return (
    <article aria-labelledby="lesson-title" className="flex min-w-0 flex-col gap-6">
      <div
        role="img"
        aria-label={`Reproductor de ejemplo, sin vídeo: ${lesson.title}`}
        className="relative flex aspect-video flex-col justify-between overflow-hidden rounded-card bg-surface-inverse-alt p-5 text-fg-on-inverse"
      >
        <div className="flex items-start justify-between gap-4">
          <p className="min-w-0 font-heading text-lg leading-snug">{lesson.title}</p>
          <span className="flex-none font-heading text-sm font-semibold">beway</span>
        </div>
        <span className="flex h-16 w-16 items-center justify-center self-center rounded-full bg-fg-on-inverse text-surface-inverse-alt">
          <Icon name="play" size={24} />
        </span>
        <div className="flex flex-col gap-2">
          <div className="h-1 overflow-hidden rounded-tiny bg-fg-on-inverse-muted/30" />
          <div className="flex items-center justify-between gap-3 text-xs text-fg-on-inverse-muted">
            <span className="tabular-nums">{`0:00 / ${lesson.durationMin}:00`}</span>
            <span>Contenido de ejemplo</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-xs font-semibold text-fg-muted">APRENDE Y APLICA</p>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={done ? 'success' : 'neutral'}>{done ? 'Completado' : 'Pendiente'}</StatusBadge>
          <StatusBadge tone="neutral">Simulación</StatusBadge>
          <span className="text-sm text-fg-muted">{`Bloque ${position} de ${total} · ${moduleTitle}`}</span>
        </div>
        <h2 id="lesson-title" className="text-h3 font-heading text-fg-heading">
          {lesson.title}
        </h2>
        <p className="max-w-prose text-fg-body">{lesson.description}</p>

        <section aria-labelledby="resources-title" className="flex flex-col gap-2 border-t border-line-subtle pt-5">
          <h3 id="resources-title" className="font-heading text-lg text-fg-heading">
            Recursos de la lección
          </h3>
          <ul className="flex flex-col">
            {lesson.resources.map((r) => (
              <li key={r} className="flex items-center justify-between gap-4 border-t border-line-subtle py-3 first:border-t-0">
                <span className="min-w-0 text-fg-body">{r}</span>
                <Button variant="ghost" size="sm" disabled>
                  Ver recurso
                </Button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-fg-muted">Los recursos llegarán con el contenido real del curso.</p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-5">
          <Button variant="outline" icon="arrow-left" disabled={!hasPrev} onClick={onPrev}>
            Lección anterior
          </Button>
          {primary}
        </div>
      </div>
    </article>
  );
}
