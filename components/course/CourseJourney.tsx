import { Icon } from '@ds';
import type { CourseDetailVM } from '@/lib/models/course';
import type { LessonModuleVM } from '@/lib/models/lesson';

/* Recorrido del programa (ficha 13): un módulo numerado por fila del temario. Si el módulo tiene bloques, se despliega
   con `details` (acordeón nativo, sin JavaScript) y el panel lateral no se mueve. Sin bloques, la fila es fija.
   El módulo se empareja por título: el orden o el número de módulos del servicio no decide a qué fila va. */
export function CourseJourney({
  syllabus,
  modules,
}: {
  syllabus: CourseDetailVM['syllabus'];
  modules: LessonModuleVM[];
}) {
  return (
    <ol className="flex flex-col">
      {syllabus.map((item, i) => {
        const lessons = modules.find((m) => m.title === item.title)?.lessons ?? [];
        const head = (
          <>
            <span className="w-7 flex-none text-sm tabular-nums text-fg-muted">{String(i + 1).padStart(2, '0')}</span>
            <span className="min-w-0 flex-1 font-semibold text-fg-heading">{item.title}</span>
            {item.durationLabel ? <span className="flex-none text-sm text-fg-muted">{item.durationLabel}</span> : null}
          </>
        );
        return (
          <li key={item.title} className="border-t border-line-subtle first:border-t-0">
            {lessons.length > 0 ? (
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  {head}
                  <span className="flex-none text-fg-muted transition-transform duration-200 group-open:rotate-180">
                    <Icon name="chevron-down" size={16} />
                  </span>
                </summary>
                <ul className="flex flex-col gap-2 pb-4 pl-11">
                  {lessons.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-4 text-sm text-fg-body">
                      <span>{l.title}</span>
                      <span className="flex-none text-fg-muted">{`${l.durationMin} min`}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <div className="flex items-center gap-4 py-4">{head}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
