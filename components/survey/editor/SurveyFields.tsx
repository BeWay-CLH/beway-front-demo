'use client';

import { Checkbox, Field, Input, Select, Switch, Textarea } from '@ds';
import { type PublisherVM, type SurveyAdminDetailVM, type SurveyAdminError } from '@/lib/models/survey-admin';

/* Quién publica: Admin elige empresa; un representante (G) queda fijado a la suya (DEC-016). */
export type SurveyScope = { kind: 'admin'; publishers: PublisherVM[] } | { kind: 'company'; publisher: PublisherVM };

/* Datos, audiencia, fechas y consentimiento de la encuesta (F-05). Las preguntas van en SurveySectionsEditor. */
export function SurveyFields({
  survey,
  scope,
  errors,
  onPatch,
}: {
  survey: SurveyAdminDetailVM;
  scope: SurveyScope;
  errors: SurveyAdminError[];
  onPatch: (patch: Partial<SurveyAdminDetailVM>) => void;
}) {
  const has = (key: string) => errors.some((e) => e.key === key);
  const message = (key: string) => errors.find((e) => e.key === key)?.message;

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="sv-datos" className="flex flex-col gap-5">
        <h2 id="sv-datos" className="text-h3 font-heading text-fg-heading">
          Datos
        </h2>
        <Field label="Título" htmlFor="sv-title" required error={message('title')}>
          <Input id="sv-title" value={survey.title} invalid={has('title')} onChange={(e) => onPatch({ title: e.target.value })} />
        </Field>
        <Field label="Resumen" htmlFor="sv-summary" hint="Lo ve la persona en la lista de encuestas.">
          <Textarea id="sv-summary" rows={2} value={survey.summary} onChange={(e) => onPatch({ summary: e.target.value })} />
        </Field>
        <Field label="Introducción" htmlFor="sv-intro" hint="Lo que lee antes de empezar.">
          <Textarea id="sv-intro" rows={3} value={survey.intro} onChange={(e) => onPatch({ intro: e.target.value })} />
        </Field>
        <Field label="Aviso de privacidad" htmlFor="sv-privacy">
          <Textarea id="sv-privacy" rows={2} value={survey.privacyNote} onChange={(e) => onPatch({ privacyNote: e.target.value })} />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Minutos estimados" htmlFor="sv-minutes" error={message('minutes')}>
            <Input
              id="sv-minutes"
              type="number"
              min={1}
              value={survey.estimatedMinutes}
              invalid={has('minutes')}
              onChange={(e) => onPatch({ estimatedMinutes: Number(e.target.value) })}
            />
          </Field>
          {scope.kind === 'admin' ? (
            <Field label="Empresa que publica" htmlFor="sv-publisher" hint="CLH publica como una empresa más.">
              <Select
                id="sv-publisher"
                value={survey.publisherId}
                options={scope.publishers.map((p) => ({ value: p.id, label: p.name }))}
                onChange={(e) => onPatch({ publisherId: e.target.value })}
              />
            </Field>
          ) : (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-fg-heading">Empresa que publica</span>
              <p className="text-fg-body">{scope.publisher.name}</p>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="sv-audiencia" className="flex flex-col gap-5">
        <h2 id="sv-audiencia" className="text-h3 font-heading text-fg-heading">
          Audiencia y fechas
        </h2>
        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-3 text-sm font-semibold text-fg-heading">Quién la ve</legend>
          <Checkbox
            label="Quien sigue a la empresa"
            checked={survey.audience.follows}
            onChange={(follows) => onPatch({ audience: { ...survey.audience, follows } })}
          />
          <Checkbox
            label="Quien tiene su categoría entre sus intereses"
            checked={survey.audience.interested}
            onChange={(interested) => onPatch({ audience: { ...survey.audience, interested } })}
          />
          {message('audience') ? (
            <p role="alert" className="text-sm text-status-danger-text">
              {message('audience')}
            </p>
          ) : null}
        </fieldset>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Abre el" htmlFor="sv-opens" hint="Opcional.">
            <Input id="sv-opens" type="date" value={survey.opensAt ?? ''} onChange={(e) => onPatch({ opensAt: e.target.value || undefined })} />
          </Field>
          <Field label="Cierra el" htmlFor="sv-closes" hint="Opcional." error={message('dates')}>
            <Input
              id="sv-closes"
              type="date"
              value={survey.closesAt ?? ''}
              invalid={has('dates')}
              onChange={(e) => onPatch({ closesAt: e.target.value || undefined })}
            />
          </Field>
        </div>
      </section>

      <section aria-labelledby="sv-consentimiento" className="flex flex-col gap-5">
        <h2 id="sv-consentimiento" className="text-h3 font-heading text-fg-heading">
          Consentimiento
        </h2>
        <Field label="Texto del consentimiento" htmlFor="sv-consent" error={message('consent')}>
          <Textarea
            id="sv-consent"
            rows={2}
            value={survey.consent.text}
            invalid={has('consent')}
            onChange={(e) => onPatch({ consent: { ...survey.consent, text: e.target.value } })}
          />
        </Field>
        <Switch
          label="Obligatorio para responder"
          checked={survey.consent.required}
          onChange={(required) => onPatch({ consent: { ...survey.consent, required } })}
        />
      </section>
    </div>
  );
}
