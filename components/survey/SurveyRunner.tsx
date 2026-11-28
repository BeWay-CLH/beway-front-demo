'use client';

import { useEffect, useState, useTransition } from 'react';
import { Alert, Button, Checkbox } from '@ds';
import { readStored, parseStored, writeStored } from '@/components/demo-store';
import { NavButton } from '@/components/NavButton';
import { submitSurveyAnswers } from '@/lib/actions/surveys';
import { formatList } from '@/lib/format';
import type { SurveyAnswersVM, SurveyDetailVM, SurveyQuestionVM } from '@/lib/models/survey';
import { QuestionField, type AnswerValue } from './QuestionField';
import { SurveyFacts } from './SurveyFacts';
import { questionsText } from './survey-labels';
import { completedKey, draftKey, useCompletedSurveys, type SurveyDraft } from './survey-store';

/* Responder una encuesta (BE-040, fichas 32 y 33): introducción con consentimiento, una pregunta por pantalla, revisión y envío.
   La barra tiene un segmento por pregunta real de la encuesta. El borrador vive en sessionStorage (con try/catch); enviar es una
   simulación y nunca dice que se guardó (DEC-006). Un error de validación va junto a su pregunta y no borra nada. */

type Phase = 'intro' | 'review' | 'sent' | number;

const isAnswered = (q: SurveyQuestionVM, v: AnswerValue | undefined): boolean => {
  if (v === undefined) return false;
  if (q.type === 'multiple') return Array.isArray(v) && v.length > 0;
  if (q.type === 'scale') return typeof v === 'number';
  return typeof v === 'string' && v.trim().length > 0;
};

/* Qué falta para poder avanzar, dicho de forma que se pueda arreglar. */
const problemOf = (q: SurveyQuestionVM, v: AnswerValue | undefined): string | undefined => {
  if (!q.required || isAnswered(q, v)) return undefined;
  if (q.type === 'multiple') return 'Elige al menos una opción para continuar.';
  if (q.type === 'scale') return `Elige un valor del 1 al ${q.max} para continuar.`;
  if (q.type === 'single') return 'Elige una opción para continuar.';
  return 'Escribe tu respuesta para continuar.';
};

function displayAnswer(q: SurveyQuestionVM, v: AnswerValue | undefined): string | undefined {
  if (!isAnswered(q, v)) return undefined;
  if (q.type === 'single') return q.options.find((o) => o.value === v)?.label ?? String(v);
  if (q.type === 'multiple') return formatList((v as string[]).map((x) => q.options.find((o) => o.value === x)?.label ?? x));
  if (q.type === 'scale') return `${v} de ${q.max}`;
  return String(v);
}

function focusQuestion(id: string) {
  requestAnimationFrame(() => document.getElementById(`q-${id}`)?.querySelector<HTMLElement>('input, textarea')?.focus());
}

/* Al cambiar de pantalla, el foco va al encabezado de la nueva (Pregunta N de M o Revisa tus respuestas) para que se anuncie. */
function focusStep() {
  requestAnimationFrame(() => document.getElementById('survey-step')?.focus());
}

export function SurveyRunner({ survey, userId }: { survey: SurveyDetailVM; userId: string }) {
  const { sections } = survey;
  /* Todas las preguntas en orden, cada una con su sección: la encuesta avanza de una en una. */
  const flat = sections.flatMap((section) => section.questions.map((question) => ({ question, section })));
  const total = flat.length;

  const completedIds = useCompletedSurveys(userId);
  const [answers, setAnswers] = useState<SurveyAnswersVM>({});
  const [consent, setConsent] = useState(false);
  const [restored, setRestored] = useState(false);
  const [phase, setPhase] = useState<Phase>('intro');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consentError, setConsentError] = useState<string>();
  const [pending, startTransition] = useTransition();

  /* Un borrador del navegador manda sobre el del servidor (BE-012: el servidor permite seguir en otro dispositivo). */
  useEffect(() => {
    const stored = parseStored<SurveyDraft>(readStored(draftKey(userId, survey.id)));
    if (stored) {
      setAnswers(stored.answers ?? {});
      setConsent(Boolean(stored.consent));
    } else if (survey.savedDraft) {
      setAnswers(survey.savedDraft);
    }
    setRestored(true);
  }, [userId, survey.id, survey.savedDraft]);

  useEffect(() => {
    if (!restored || phase === 'sent') return;
    const hasAnything = Object.keys(answers).length > 0 || consent;
    writeStored(draftKey(userId, survey.id), hasAnything ? ({ answers, consent } satisfies SurveyDraft) : null);
  }, [answers, consent, restored, phase, userId, survey.id]);

  const hasProgress = Object.keys(answers).length > 0;
  const problems = flat.map(({ question }) => problemOf(question, answers[question.id]));
  const firstProblem = problems.findIndex((p) => p !== undefined);
  const firstMessage = firstProblem === -1 ? undefined : problems[firstProblem];

  /* Primera pregunta de cada sección: el "Editar" de la revisión la lleva ahí. */
  const sectionStart = (sectionIndex: number) => flat.findIndex(({ section }) => section.id === sections[sectionIndex].id);

  const goTo = (target: Phase) => {
    setErrors({});
    setPhase(target);
    if (target !== 'intro') focusStep();
  };

  const setAnswer = (q: SurveyQuestionVM, value: AnswerValue) => {
    setAnswers((a) => ({ ...a, [q.id]: value }));
    setErrors((e) => {
      if (!e[q.id]) return e;
      const { [q.id]: _gone, ...rest } = e;
      return rest;
    });
  };

  const start = () => {
    if (survey.consent.required && !consent) {
      setConsentError('Acepta para empezar. Es lo que nos permite recoger tus respuestas.');
      return;
    }
    setConsentError(undefined);
    goTo(hasProgress ? (firstProblem === -1 ? 'review' : firstProblem) : 0);
  };

  const next = () => {
    if (typeof phase !== 'number') return;
    const message = problems[phase];
    if (message) {
      setErrors({ [flat[phase].question.id]: message });
      focusQuestion(flat[phase].question.id);
      return;
    }
    goTo(phase + 1 < total ? phase + 1 : 'review');
  };

  const back = () => goTo(phase === 'review' ? total - 1 : typeof phase === 'number' && phase > 0 ? phase - 1 : 'intro');

  const send = () => {
    if (firstMessage) {
      goTo(firstProblem);
      setErrors({ [flat[firstProblem].question.id]: firstMessage });
      focusQuestion(flat[firstProblem].question.id);
      return;
    }
    startTransition(async () => {
      await submitSurveyAnswers(survey.id, answers);
      writeStored(draftKey(userId, survey.id), null);
      writeStored(completedKey(userId), [...completedIds.filter((id) => id !== survey.id), survey.id]);
      setPhase('sent');
    });
  };

  /* Enviada: ahora mismo o antes, en esta sesión. */
  if (phase === 'sent' || completedIds.includes(survey.id)) {
    return (
      <div className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
        <Alert tone="info" title="Simulación">
          No hemos guardado tus respuestas. En la demo, esta encuesta aparece como completada mientras no cierres esta pestaña.
        </Alert>
        <p className="text-fg-body">
          {phase === 'sent'
            ? `Tus respuestas no han salido de este navegador. Con una cuenta real, las recibirían ${survey.publisher.name} y BeWay.`
            : 'Ya la enviaste en esta sesión.'}
        </p>
        <div>
          <NavButton href="/talent/surveys" size="lg" iconAfter="arrow-right">
            Ver mis encuestas
          </NavButton>
        </div>
      </div>
    );
  }

  if (phase === 'intro') {
    return (
      <div className="flex flex-col gap-4">
        <section aria-labelledby="about-title" className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
          <h2 id="about-title" className="text-h3 font-heading text-fg-heading">Sobre esta encuesta</h2>
          <p className="text-fg-body">{survey.intro}</p>
          <SurveyFacts survey={survey} sectionCount={sections.length} />
        </section>

        <section aria-labelledby="before-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6">
          <h2 id="before-title" className="text-h3 font-heading text-fg-heading">Antes de empezar</h2>
          <div className="flex flex-col gap-1">
            <p className="font-semibold text-fg-heading">Quién verá tus respuestas</p>
            <p className="text-sm text-fg-body">{survey.privacyNote}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Checkbox
              id="survey-consent"
              label={survey.consent.text}
              checked={consent}
              required={survey.consent.required}
              aria-invalid={consentError ? true : undefined}
              aria-describedby={consentError ? 'survey-consent-error' : undefined}
              onChange={(next) => {
                setConsent(next);
                if (next) setConsentError(undefined);
              }}
            />
            {consentError ? (
              <p id="survey-consent-error" className="text-sm text-status-danger-text">{consentError}</p>
            ) : null}
          </div>
          {hasProgress ? (
            <p className="text-sm text-fg-muted">Ya tienes respuestas. Seguirás donde lo dejaste.</p>
          ) : null}
          <div>
            <Button type="button" size="lg" iconAfter="arrow-right" onClick={start}>
              {hasProgress ? 'Continuar' : 'Empezar'}
            </Button>
          </div>
        </section>

        <section aria-labelledby="asks-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
          <h2 id="asks-title" className="text-h3 font-heading text-fg-heading">Qué te preguntaremos</h2>
          <ol className="flex flex-col gap-4">
            {sections.map((s) => (
              <li key={s.id} className="flex flex-col gap-1">
                <span className="font-semibold text-fg-heading">{s.title}</span>
                {s.description ? <span className="text-sm text-fg-muted">{s.description}</span> : null}
                <span className="text-sm text-fg-body">{questionsText(s.questions.length)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    );
  }

  /* Segmentos hasta la pregunta actual (incluida); en la revisión, todos. */
  const active = phase === 'review' ? total - 1 : phase;
  const isReview = phase === 'review';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 text-sm text-fg-muted">
        <span>{survey.publisher.name}</span>
        <span>{`${survey.estimatedMinutes} min`}</span>
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {flat.map(({ question }, i) => (
          <span key={question.id} className={`h-1.5 flex-1 rounded-tiny ${i <= active ? 'bg-accent-teal' : 'bg-line-subtle'}`} />
        ))}
      </div>

      <section className="flex min-w-0 flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6 md:p-8">
        {typeof phase === 'number' ? (
          <>
            <div className="flex flex-col gap-1">
              <p id="survey-step" tabIndex={-1} className="text-xs font-bold uppercase tracking-eyebrow text-fg-muted">{`Pregunta ${phase + 1} de ${total}`}</p>
              <p className="text-sm text-fg-muted">{flat[phase].section.title}</p>
            </div>
            <QuestionField
              key={flat[phase].question.id}
              question={flat[phase].question}
              value={answers[flat[phase].question.id]}
              error={errors[flat[phase].question.id]}
              onChange={(v) => setAnswer(flat[phase].question, v)}
            />
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-bold uppercase tracking-eyebrow text-fg-muted">Revisión</p>
              <h2 id="survey-step" tabIndex={-1} className="text-h3 font-heading text-fg-heading">Revisa tus respuestas</h2>
              <p className="text-sm text-fg-muted">Al enviar no podrás cambiarlas. Si algo no es correcto, edítalo antes.</p>
            </div>
            <div className="flex flex-col gap-6">
              {sections.map((section, index) => (
                <section key={section.id} aria-labelledby={`rv-${section.id}`} className="flex flex-col border-t border-line-subtle pt-4 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between gap-4">
                    <h3 id={`rv-${section.id}`} className="font-semibold text-fg-heading">{section.title}</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Editar ${section.title}`}
                      style={{ marginRight: 'calc(var(--space-3) * -1)' }}
                      onClick={() => goTo(sectionStart(index))}
                    >
                      Editar
                    </Button>
                  </div>
                  <dl className="flex flex-col">
                    {section.questions.map((q) => {
                      const shown = displayAnswer(q, answers[q.id]);
                      return (
                        <div key={q.id} className="flex flex-col gap-1 border-t border-line-subtle py-3 first:border-t-0 md:flex-row md:justify-between md:gap-8">
                          <dt className="text-sm text-fg-muted md:max-w-[45%]">{q.prompt}</dt>
                          <dd className={`min-w-0 break-words md:text-right ${shown ? 'text-fg-body' : 'text-fg-muted'}`}>
                            {shown ?? 'Sin respuesta'}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-line-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
          {phase === 0 ? (
            <NavButton href="/talent/surveys" variant="ghost" icon="x">
              Salir
            </NavButton>
          ) : (
            <Button type="button" variant="ghost" icon="arrow-left" onClick={back}>
              Anterior
            </Button>
          )}
          {isReview ? (
            <Button type="button" size="lg" disabled={pending} onClick={send}>
              {pending ? 'Enviando…' : 'Enviar respuestas'}
            </Button>
          ) : (
            <Button type="button" size="lg" iconAfter="arrow-right" onClick={next}>
              Siguiente
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
