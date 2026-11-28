'use client';

import { Button, Field, IconButton, Input, Select, Switch } from '@ds';
import type { SurveyQuestionVM } from '@/lib/models/survey';
import { newQuestion, tempId } from '@/lib/models/survey-admin';

/* Una pregunta en edición (F-05, BE-018). El tipo elige sus campos. Cambiar de tipo reinicia los de ese tipo y conserva
   enunciado, ayuda y obligatoriedad. Las opciones guardan un `value` estable: editar su texto no cambia lo ya respondido. */

type Choice = Extract<SurveyQuestionVM, { type: 'single' | 'multiple' }>;
type Scale = Extract<SurveyQuestionVM, { type: 'scale' }>;
type Text = Extract<SurveyQuestionVM, { type: 'short-text' | 'long-text' }>;

const TYPES: { value: SurveyQuestionVM['type']; label: string }[] = [
  { value: 'single', label: 'Opción única' },
  { value: 'multiple', label: 'Opción múltiple' },
  { value: 'scale', label: 'Escala' },
  { value: 'short-text', label: 'Texto corto' },
  { value: 'long-text', label: 'Texto largo' },
];

const SCALE_MAX = [5, 7, 10] as const;

/* Cambiar entre opción única y múltiple conserva las opciones ya escritas; los demás tipos empiezan con sus campos vacíos.
   Los números se validan en surveyErrors: aquí un campo vacío pasa a 0 sin borrar lo que hay escrito. */
const retype = (q: SurveyQuestionVM, type: SurveyQuestionVM['type']): SurveyQuestionVM => {
  const next = { ...newQuestion(type, q.id), prompt: q.prompt, help: q.help, required: q.required };
  const isChoice = (t: SurveyQuestionVM['type']) => t === 'single' || t === 'multiple';
  if (q.type === 'single' || q.type === 'multiple') {
    if (isChoice(type)) return { ...next, options: q.options } as SurveyQuestionVM;
  }
  return next;
};

export function QuestionEditor({
  question: q,
  index,
  errors,
  onChange,
  onRemove,
}: {
  question: SurveyQuestionVM;
  index: number;
  /* Mensajes de esta pregunta, de `surveyErrors`. */
  errors: string[];
  onChange: (next: SurveyQuestionVM) => void;
  onRemove: () => void;
}) {
  const field = (name: string) => `${q.id}-${name}`;

  return (
    <div className="flex flex-col gap-5 border-t border-line-subtle pt-6 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-fg-heading">{`Pregunta ${index + 1}`}</p>
        <IconButton label={`Quitar pregunta ${index + 1}`} icon="trash-2" variant="outline" onClick={onRemove} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Tipo" htmlFor={field('type')}>
          <Select
            id={field('type')}
            value={q.type}
            options={TYPES}
            onChange={(e) => onChange(retype(q, TYPES.find((t) => t.value === e.target.value)?.value ?? q.type))}
          />
        </Field>
        <div className="md:pt-7">
          <Switch label="Obligatoria" checked={q.required} onChange={(required) => onChange({ ...q, required })} />
        </div>
      </div>

      <Field label="Enunciado" htmlFor={field('prompt')} required>
        <Input
          id={field('prompt')}
          value={q.prompt}
          invalid={errors.length > 0 && !q.prompt.trim()}
          onChange={(e) => onChange({ ...q, prompt: e.target.value })}
        />
      </Field>
      <Field label="Ayuda (opcional)" htmlFor={field('help')}>
        <Input id={field('help')} value={q.help ?? ''} onChange={(e) => onChange({ ...q, help: e.target.value || undefined })} />
      </Field>

      {q.type === 'single' || q.type === 'multiple' ? <ChoiceFields question={q} invalid={errors.length > 0} onChange={onChange} /> : null}
      {q.type === 'scale' ? <ScaleFields question={q} onChange={onChange} /> : null}
      {q.type === 'short-text' || q.type === 'long-text' ? <TextFields question={q} onChange={onChange} /> : null}

      {errors.length > 0 ? (
        <ul role="alert" className="flex list-disc flex-col gap-1 pl-5 text-sm text-status-danger-text">
          {errors.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ChoiceFields({ question: q, invalid, onChange }: { question: Choice; invalid: boolean; onChange: (next: SurveyQuestionVM) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold text-fg-heading">Opciones</span>
      <ol className="flex flex-col gap-3">
        {q.options.map((o, i) => (
          <li key={o.value} className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <Field label={`Opción ${i + 1}`} htmlFor={`${q.id}-op-${i}`}>
                <Input
                  id={`${q.id}-op-${i}`}
                  value={o.label}
                  invalid={invalid && !o.label.trim()}
                  onChange={(e) => onChange({ ...q, options: q.options.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                />
              </Field>
            </div>
            <IconButton
              label={`Quitar opción ${i + 1}`}
              icon="x"
              variant="outline"
              onClick={() => onChange({ ...q, options: q.options.filter((_, j) => j !== i) })}
            />
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        icon="plus"
        className="self-start"
        onClick={() => onChange({ ...q, options: [...q.options, { value: tempId('op'), label: '' }] })}
      >
        Añadir opción
      </Button>
      {q.type === 'multiple' ? <MaxChoices question={q} onChange={onChange} /> : null}
    </div>
  );
}

function MaxChoices({ question: q, onChange }: { question: Extract<Choice, { type: 'multiple' }>; onChange: (next: SurveyQuestionVM) => void }) {
  return (
    <Field label="Máximo de opciones" htmlFor={`${q.id}-max`} hint="Vacío = sin límite.">
      <Input
        id={`${q.id}-max`}
        type="number"
        min={1}
        value={q.max ?? ''}
        onChange={(e) => onChange({ ...q, max: e.target.value.trim() === '' ? undefined : Number(e.target.value) })}
      />
    </Field>
  );
}

function ScaleFields({ question: q, onChange }: { question: Scale; onChange: (next: SurveyQuestionVM) => void }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Field label="Puntos" htmlFor={`${q.id}-max`}>
        <Select
          id={`${q.id}-max`}
          value={String(q.max)}
          options={SCALE_MAX.map((n) => ({ value: String(n), label: `De 1 a ${n}` }))}
          onChange={(e) => onChange({ ...q, max: SCALE_MAX.find((n) => String(n) === e.target.value) ?? q.max })}
        />
      </Field>
      <Field label="Extremo bajo" htmlFor={`${q.id}-min`}>
        <Input id={`${q.id}-min`} value={q.minLabel} onChange={(e) => onChange({ ...q, minLabel: e.target.value })} />
      </Field>
      <Field label="Extremo alto" htmlFor={`${q.id}-maxlabel`}>
        <Input id={`${q.id}-maxlabel`} value={q.maxLabel} onChange={(e) => onChange({ ...q, maxLabel: e.target.value })} />
      </Field>
    </div>
  );
}

function TextFields({ question: q, onChange }: { question: Text; onChange: (next: SurveyQuestionVM) => void }) {
  return (
    <Field label="Longitud máxima (caracteres)" htmlFor={`${q.id}-len`}>
      <Input
        id={`${q.id}-len`}
        type="number"
        min={1}
        value={q.maxLength}
        onChange={(e) => onChange({ ...q, maxLength: Number(e.target.value) })}
      />
    </Field>
  );
}
