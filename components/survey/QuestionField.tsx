'use client';

import { Field, Input, RadioGroup, Textarea } from '@ds';
import type { SurveyQuestionVM } from '@/lib/models/survey';

export type AnswerValue = string | string[] | number;

/* Una pregunta de encuesta (BE-040, fichas 32 y 33). Cada una es un `fieldset` con su `legend`: el enunciado es el nombre de sus
   controles; la ayuda y el error van enlazados con `aria-describedby`. Opción única y múltiple en rectángulos con input nativo
   (toda la etiqueta selecciona; el DS no da ese formato, DS_REQUESTS); escala → RadioGroup del DS con sus extremos; texto → Input
   o Textarea con su etiqueta visible. */

const option =
  'flex cursor-pointer items-center gap-3 rounded-control border border-line-control bg-surface-card px-4 py-3 text-fg-body ' +
  'has-[:checked]:border-line-accent has-[:checked]:bg-surface-accent-subtle has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 ' +
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring';
const mark = 'size-[18px] flex-none accent-line-accent';

export function QuestionField({
  question: q,
  value,
  onChange,
  error,
}: {
  question: SurveyQuestionVM;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  error?: string;
}) {
  const legendId = `lg-${q.id}`;
  const helpId = `hp-${q.id}`;
  const errorId = `er-${q.id}`;
  const controlId = `ct-${q.id}`;
  const describedBy = [q.help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  /* Los extremos de la escala se anuncian junto a los números: sin ellos un "1" no dice qué significa. */
  const scaleDescribedBy = [describedBy, `sc-min-${q.id}`, `sc-max-${q.id}`].filter(Boolean).join(' ');

  let control;
  if (q.type === 'single') {
    control = (
      <div role="radiogroup" aria-labelledby={legendId} aria-describedby={describedBy} className="flex flex-col gap-3">
        {q.options.map((o) => (
          <label key={o.value} className={option}>
            <input
              type="radio"
              name={q.id}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className={mark}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    );
  } else if (q.type === 'multiple') {
    const selected = Array.isArray(value) ? value : [];
    const atMax = q.max !== undefined && selected.length >= q.max;
    control = (
      <div role="group" aria-labelledby={legendId} aria-describedby={describedBy} className="flex flex-col gap-3">
        {q.options.map((o) => {
          const checked = selected.includes(o.value);
          return (
            <label key={o.value} className={option}>
              <input
                type="checkbox"
                value={o.value}
                checked={checked}
                disabled={!checked && atMax}
                onChange={(e) => onChange(e.target.checked ? [...selected, o.value] : selected.filter((v) => v !== o.value))}
                className={mark}
              />
              <span>{o.label}</span>
            </label>
          );
        })}
        {q.max ? <p className="text-sm text-fg-muted">{`Elige hasta ${q.max}.`}</p> : null}
      </div>
    );
  } else if (q.type === 'scale') {
    control = (
      <div className="flex flex-col gap-3">
        <RadioGroup
          direction="row"
          aria-labelledby={legendId}
          aria-describedby={scaleDescribedBy}
          style={{ flexWrap: 'wrap' }}
          options={Array.from({ length: q.max }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))}
          value={typeof value === 'number' ? String(value) : undefined}
          onChange={(v) => onChange(Number(v))}
        />
        <div className="flex justify-between gap-4 text-sm text-fg-muted">
          <span id={`sc-min-${q.id}`}>{q.minLabel}</span>
          <span id={`sc-max-${q.id}`} className="text-right">{q.maxLabel}</span>
        </div>
      </div>
    );
  } else if (q.type === 'short-text') {
    control = (
      <Input
        id={controlId}
        aria-labelledby={legendId}
        aria-describedby={describedBy}
        invalid={Boolean(error)}
        maxLength={q.maxLength}
        value={typeof value === 'string' ? value : ''}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  } else {
    const text = typeof value === 'string' ? value : '';
    control = (
      <div className="flex flex-col gap-2">
        <Field label="Tu idea" htmlFor={controlId}>
          <Textarea
            id={controlId}
            aria-describedby={describedBy}
            invalid={Boolean(error)}
            rows={6}
            maxLength={q.maxLength}
            value={text}
            onChange={(e) => onChange(e.target.value)}
          />
        </Field>
        <span className="text-sm tabular-nums text-fg-muted">{`${text.length} / ${q.maxLength}`}</span>
      </div>
    );
  }

  return (
    <fieldset id={`q-${q.id}`} className="flex min-w-0 flex-col gap-4">
      <legend id={legendId}>
        <h2 className="text-h2 font-heading text-fg-heading">
          {q.prompt}
          {q.required ? null : <span className="text-base font-normal text-fg-muted"> (opcional)</span>}
        </h2>
      </legend>
      {q.help ? (
        <p id={helpId} className="-mt-2 text-sm text-fg-muted">
          {q.help}
        </p>
      ) : null}
      {control}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-status-danger-text">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
