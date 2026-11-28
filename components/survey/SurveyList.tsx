'use client';

import { useState } from 'react';
import { Button } from '@ds';
import { NavButton } from '@/components/NavButton';
import { KeyboardTabs } from '@/components/tabs/KeyboardTabs';
import { formatDate } from '@/lib/format';
import type { SurveyFilter, SurveySummaryVM } from '@/lib/models/survey';
import { SurveyCard } from './SurveyCard';
import { SurveyFilters } from './SurveyFilters';
import { useCompletedSurveys } from './survey-store';

const MAX_NOT_ELIGIBLE = 3;

const byClosing = (a: SurveySummaryVM, b: SurveySummaryVM) => (a.closesAt ?? '').localeCompare(b.closesAt ?? '');

/* Orden de lectura: lo que se puede responder, por quién cierra antes; luego las próximas y al final las cerradas. */
function sortAvailable(items: SurveySummaryVM[]): SurveySummaryVM[] {
  const group = (s: SurveySummaryVM) => (s.status === 'open' ? 0 : s.status === 'upcoming' ? 1 : 2);
  return [...items].sort((a, b) => group(a) - group(b) || (group(a) === 2 ? byClosing(b, a) : byClosing(a, b)));
}

/* Cada grupo de la galería. Solo reparte: el estado de cada encuesta sale de sus datos y de la sesión, nunca del filtro. */
function groupsOf(list: SurveySummaryVM[], completedIds: string[]) {
  const isDone = (s: SurveySummaryVM) => s.participation === 'completed' || completedIds.includes(s.id);
  return {
    done: list.filter(isDone),
    available: sortAvailable(list.filter((s) => !isDone(s) && s.eligibility !== 'not-eligible')),
    others: list.filter((s) => !isDone(s) && s.eligibility === 'not-eligible').sort(byClosing),
  };
}

/* Estado vacío cuando el buscador o la empresa dejan la pestaña sin nada: no se dice que "todavía" no hay encuestas. */
function NoFilterResults({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-fg-body">{text}</p>
      <NavButton href="/talent/surveys" variant="ghost" icon="x" className="-ml-4">
        Limpiar filtros
      </NavButton>
    </div>
  );
}

/* Galería de encuestas (BE-040, ficha 31). `surveys` son todas, para el resumen y las empresas; `shown` son las que pasan
   el buscador y la empresa de la URL. Las completadas y los borradores vienen de la sesión del navegador (sessionStorage). */
export function SurveyList({
  userId,
  surveys,
  shown,
  filter,
}: {
  userId: string;
  surveys: SurveySummaryVM[];
  shown: SurveySummaryVM[];
  filter: SurveyFilter;
}) {
  const completedIds = useCompletedSurveys(userId);
  const [tab, setTab] = useState<'available' | 'completed'>('available');
  const filtered = Boolean(filter.q || filter.company);

  const all = groupsOf(surveys, completedIds);
  const view = groupsOf(shown, completedIds);
  /* Con empresa elegida, todas las que quedan son de esa empresa: el tope solo tiene sentido en la lista general. */
  const othersShown = filter.company ? view.others : view.others.slice(0, MAX_NOT_ELIGIBLE);
  const othersHidden = view.others.length - othersShown.length;

  const pending = all.available.filter((s) => s.status === 'open');
  const firstPending = pending[0];
  const finding = firstPending
    ? `Tienes ${pending.length} ${pending.length === 1 ? 'encuesta' : 'encuestas'} para responder. La que antes cierra es la de ${firstPending.publisher.name}, el ${formatDate(firstPending.closesAt ?? '')}.`
    : 'No tienes encuestas para responder ahora.';

  const publishers = surveys
    .map((s) => s.publisher)
    .filter((p, i, list) => list.findIndex((x) => x.slug === p.slug) === i)
    .sort((a, b) => a.name.localeCompare(b.name));

  const availableBody = (
    <div className="flex flex-col gap-8">
      {view.available.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 min-[650px]:grid-cols-2 min-[900px]:grid-cols-3">
          {view.available.map((s) => (
            <SurveyCard key={s.id} survey={s} userId={userId} completed={false} primary={s.id === firstPending?.id} />
          ))}
        </ul>
      ) : filtered ? (
        <NoFilterResults text="No hay encuestas disponibles con estos filtros." />
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-fg-body">
            {view.others.length > 0
              ? 'Todavía no hay encuestas para ti. Sigue a las empresas de abajo y las verás aquí.'
              : 'Todavía no hay encuestas para ti. Sigue a empresas y las verás aquí.'}
          </p>
          <NavButton href="/companies" variant="ghost" iconAfter="arrow-right" className="-ml-4">
            Explorar empresas
          </NavButton>
        </div>
      )}

      {view.others.length > 0 ? (
        <section aria-labelledby="not-for-you" className="flex flex-col gap-4 border-t border-line-subtle pt-6">
          <div className="flex flex-col gap-2">
            <h2 id="not-for-you" className="text-h3 font-heading text-fg-heading">No son para ti por ahora</h2>
            <p className="text-sm text-fg-muted">
              Siguiendo a la empresa, o añadiendo su tema a tus intereses, las verás en Disponibles.
            </p>
          </div>
          <ul className="grid grid-cols-1 gap-5 min-[650px]:grid-cols-2 min-[900px]:grid-cols-3">
            {othersShown.map((s) => (
              <SurveyCard key={s.id} survey={s} userId={userId} completed={false} primary={false} />
            ))}
          </ul>
          {othersHidden > 0 ? (
            <p className="text-sm text-fg-muted">{`Y ${othersHidden} más de otras empresas.`}</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );

  const completedBody =
    view.done.length > 0 ? (
      <ul className="grid grid-cols-1 gap-5 min-[650px]:grid-cols-2 min-[900px]:grid-cols-3">
        {view.done.map((s) => (
          <SurveyCard key={s.id} survey={s} userId={userId} completed primary={false} />
        ))}
      </ul>
    ) : filtered ? (
      <NoFilterResults text="No hay encuestas completadas con estos filtros." />
    ) : (
      <div className="flex flex-col items-start gap-3">
        <p className="text-fg-body">Todavía no has completado ninguna encuesta. Las que envíes aparecerán aquí.</p>
        <Button variant="ghost" onClick={() => setTab('available')} className="-ml-4">
          Ver encuestas disponibles
        </Button>
      </div>
    );

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <p className="text-xs font-bold uppercase tracking-eyebrow text-fg-accent">Escuchar para construir</p>
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Tu opinión también construye.</h1>
        <p className="text-fg-muted" aria-live="polite">{finding}</p>
      </header>

      <SurveyFilters filter={filter} publishers={publishers} />

      <div className="flex flex-col gap-3">
        {filtered ? (
          <p className="text-sm text-fg-muted" aria-live="polite">{`Mostrando ${shown.length} de ${surveys.length} encuestas`}</p>
        ) : null}
        <KeyboardTabs
          label="Tus encuestas"
          value={tab}
          onChange={(v) => setTab(v as 'available' | 'completed')}
          items={[
            { value: 'available', label: 'Disponibles', count: view.available.length },
            { value: 'completed', label: 'Completadas', count: view.done.length },
          ]}
        >
          {tab === 'available' ? availableBody : completedBody}
        </KeyboardTabs>
      </div>
    </div>
  );
}
