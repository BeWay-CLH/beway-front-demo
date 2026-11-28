'use client';

import { NavButton } from '@/components/NavButton';
import { StatusBadge } from '@/components/StatusBadge';
import type { SurveySummaryVM } from '@/lib/models/survey';
import { dateNote, questionsText, reasonText, rowState, stateAction, stateBadge } from './survey-labels';
import { useHasDraft } from './survey-store';

/* Una encuesta como tarjeta de la galería (BE-040, ficha 31): quién la publica y su sello de estado arriba, el título y de qué
   trata, cuánto dura y por qué la ve, y la acción a todo el ancho. Las que no son para la persona no se atenúan con opacidad
   (perdería contraste): usan el gris de apoyo y su acción lleva a la empresa. */
export function SurveyCard({
  survey,
  userId,
  completed,
  primary,
}: {
  survey: SurveySummaryVM;
  userId: string;
  completed: boolean;
  /* La acción más frecuente de la pantalla: una sola tarjeta lleva el botón principal. */
  primary: boolean;
}) {
  const hasDraft = useHasDraft(userId, survey.id);
  const state = rowState(survey, { completed, hasDraft });
  const badge = stateBadge[state];
  const action = stateAction[state];
  const href = state === 'not-eligible' ? `/companies/${survey.publisher.slug}` : `/talent/surveys/${survey.slug}`;
  const muted = state === 'not-eligible';
  const date = muted ? undefined : dateNote(survey);

  return (
    <li className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-5">
      <div className="flex items-start justify-between gap-3">
        {/* El chip es blanco en los dos temas: su contenido se pinta con la paleta clara para que la inicial se lea en oscuro. */}
        <span
          data-theme="light"
          className="flex size-10 flex-none items-center justify-center overflow-hidden rounded-control border border-line-subtle bg-white"
        >
          {survey.publisher.logo ? (
            <img src={survey.publisher.logo} alt="" className="max-h-[78%] max-w-[78%] object-contain" />
          ) : (
            <span aria-hidden="true" className="font-heading text-fg-heading">{survey.publisher.name[0]}</span>
          )}
        </span>
        {badge ? (
          <StatusBadge tone={badge.tone} icon={badge.icon}>
            {badge.label}
          </StatusBadge>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="text-sm text-fg-muted">{survey.publisher.name}</span>
        <h3 className={`font-heading text-[17px] font-semibold leading-snug ${muted ? 'text-fg-body' : 'text-fg-heading'}`}>
          {survey.title}
        </h3>
        <p className="text-sm text-fg-body">{survey.summary}</p>
        <p className="text-sm text-fg-muted">{`${questionsText(survey.questionCount)} · ${survey.estimatedMinutes} min`}</p>
        {date ? <p className="text-sm tabular-nums text-fg-muted">{date}</p> : null}
        <p className="text-sm text-fg-muted">{reasonText(survey)}</p>
      </div>

      <NavButton
        href={href}
        variant={primary && (state === 'open' || state === 'in-progress') ? 'primary' : 'outline'}
        iconAfter="arrow-right"
        aria-label={`${action}: ${survey.title}`}
        className="w-full"
      >
        {action}
      </NavButton>
    </li>
  );
}
