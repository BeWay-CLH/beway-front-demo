'use client';

import { Button, Field, IconButton, Input } from '@ds';
import type { SurveySectionVM } from '@/lib/models/survey';
import { type SurveyAdminError, newQuestion, newSection, tempId } from '@/lib/models/survey-admin';
import { QuestionEditor } from './QuestionEditor';

/* Secciones y sus preguntas (F-05). El editor de encuesta las pone en un `fieldset disabled` cuando hay respuestas, así que
   aquí no hay que comprobarlo. Cada error va bajo la sección o pregunta a la que pertenece (`key` = su id). */

export function SurveySectionsEditor({
  sections,
  errors,
  onChange,
}: {
  sections: SurveySectionVM[];
  errors: SurveyAdminError[];
  onChange: (next: SurveySectionVM[]) => void;
}) {
  const messagesFor = (key: string) => errors.filter((e) => e.key === key).map((e) => e.message);
  const setSection = (i: number, next: SurveySectionVM) => onChange(sections.map((s, j) => (j === i ? next : s)));

  return (
    <div className="flex flex-col gap-6">
      {sections.map((sec, i) => (
        <section
          key={sec.id}
          aria-label={sec.title.trim() || `Sección ${i + 1}`}
          className="flex min-w-0 flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-5 md:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-h3 font-heading text-fg-heading">{`Sección ${i + 1}`}</h3>
            <IconButton
              label={`Quitar sección ${i + 1}`}
              icon="trash-2"
              variant="outline"
              onClick={() => onChange(sections.filter((_, j) => j !== i))}
            />
          </div>

          <Field label="Título de la sección" htmlFor={`${sec.id}-title`} required>
            <Input
              id={`${sec.id}-title`}
              value={sec.title}
              invalid={messagesFor(sec.id).length > 0 && !sec.title.trim()}
              onChange={(e) => setSection(i, { ...sec, title: e.target.value })}
            />
          </Field>
          <Field label="Descripción (opcional)" htmlFor={`${sec.id}-desc`}>
            <Input
              id={`${sec.id}-desc`}
              value={sec.description ?? ''}
              onChange={(e) => setSection(i, { ...sec, description: e.target.value || undefined })}
            />
          </Field>

          <div className="flex flex-col gap-6">
            {sec.questions.map((q, k) => (
              <QuestionEditor
                key={q.id}
                question={q}
                index={k}
                errors={messagesFor(q.id)}
                onChange={(next) => setSection(i, { ...sec, questions: sec.questions.map((x) => (x.id === q.id ? next : x)) })}
                onRemove={() => setSection(i, { ...sec, questions: sec.questions.filter((x) => x.id !== q.id) })}
              />
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            icon="plus"
            className="self-start"
            onClick={() => setSection(i, { ...sec, questions: [...sec.questions, newQuestion('single', tempId('q'))] })}
          >
            Añadir pregunta
          </Button>
          {messagesFor(sec.id).length > 0 ? (
            <ul role="alert" className="flex list-disc flex-col gap-1 pl-5 text-sm text-status-danger-text">
              {messagesFor(sec.id).map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      <Button type="button" variant="outline" icon="plus" className="self-start" onClick={() => onChange([...sections, newSection()])}>
        Añadir sección
      </Button>
    </div>
  );
}
