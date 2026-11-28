'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Alert, Button, Checkbox, Field, Input, Textarea } from '@ds';
import { parseStored, readStored } from '@/components/demo-store';
import { SimulationNotice } from '@/components/SimulationNotice';
import { StatusBadge } from '@/components/StatusBadge';
import { saveProposalAction, submitProposalAction } from '@/lib/actions/challenges';
import type { ChallengeDetailVM, ProposalDraft } from '@/lib/models/challenge';
import { joinNotice } from './challenge-labels';
import { effectiveParticipation, joinNow, proposalKey, setParticipation, useParticipationOverrides, writeProposal } from './challenge-store';

/* Propuesta del challenge (ficha 18). El borrador se guarda en sessionStorage con cada cambio, así que sobrevive a recargar la
   página; si no hay, arranca con la propuesta que ya existe (`initialDraft`). "Guardar borrador" además deja la participación
   en borrador. "Simular entrega" es una simulación: no sale del navegador y la pantalla lo dice. Unirse es un paso aparte: sin
   participación el formulario no se abre hasta unirse. El error va junto al campo y no borra lo escrito. */

type Errors = Partial<Record<keyof ProposalDraft | 'file', string>>;

const empty: ProposalDraft = { title: '', problem: '', proposal: '', workUrl: '', authorship: false };
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const isWebUrl = (value: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

/* Formato y peso del documento de apoyo (BE-033): PDF o Word, hasta 10 MB. */
const checkFile = (file?: File) => {
  if (!file) return undefined;
  if (!/\.(pdf|docx?)$/i.test(file.name)) return 'Elige un documento PDF o Word (.pdf, .doc o .docx).';
  if (file.size > MAX_FILE_BYTES) return 'El documento pesa más de 10 MB. Elige uno más ligero.';
  return undefined;
};

/* Lo obligatorio, el formato del enlace y el documento. La autoría se exige solo al enviar. */
function validate(draft: ProposalDraft, file: File | undefined): Errors {
  const errors: Errors = {};
  if (!draft.title.trim()) errors.title = 'Escribe un título para tu propuesta.';
  if (!draft.problem.trim()) errors.problem = 'Describe el problema y la evidencia que tienes.';
  if (!draft.proposal.trim()) errors.proposal = 'Escribe tu propuesta para continuar.';
  if (draft.workUrl.trim() && !isWebUrl(draft.workUrl.trim())) errors.workUrl = 'Escribe una dirección web que empiece por https://.';
  const fileError = checkFile(file);
  if (fileError) errors.file = fileError;
  return errors;
}

const statusNote = {
  open: '',
  soon: 'Este challenge todavía no recibe propuestas.',
  closed: 'Este challenge ya no recibe propuestas.',
};

export function ProposalForm({ challenge, userId, initialDraft }: { challenge: ChallengeDetailVM; userId: string; initialDraft?: ProposalDraft }) {
  const overrides = useParticipationOverrides(userId);
  const participation = effectiveParticipation(challenge.participation, overrides, challenge.slug);
  const submitted = participation === 'submitted';
  const needsJoin = participation === 'none' && challenge.status === 'open';
  const locked = submitted || challenge.status !== 'open' || participation === 'none';
  const [draft, setDraft] = useState<ProposalDraft>(initialDraft ?? empty);
  const [file, setFile] = useState<File>();
  const [errors, setErrors] = useState<Errors>({});
  const [toast, setToast] = useState<string>();
  const [pending, startTransition] = useTransition();
  const statusRef = useRef<HTMLDivElement>(null);
  const focusStatus = useRef(false);
  const dismiss = useCallback(() => setToast(undefined), []);

  /* El borrador del navegador manda; si no hay, la propuesta que ya existe. Ambos se leen al montar. */
  useEffect(() => {
    const stored = parseStored<ProposalDraft>(readStored(proposalKey(userId, challenge.slug)));
    setDraft({ ...empty, ...(stored ?? initialDraft) });
  }, [userId, challenge.slug, initialDraft]);

  /* Tras "Simular entrega" el formulario se bloquea: el foco va al aviso de estado para que no caiga en el cuerpo. */
  useEffect(() => {
    if (submitted && focusStatus.current) {
      focusStatus.current = false;
      statusRef.current?.focus();
    }
  }, [submitted]);

  const change = (patch: Partial<ProposalDraft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    writeProposal(userId, challenge.slug, next);
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !(key in patch))));
  };

  const focusFirst = (found: Errors) => {
    const id = Object.keys(found)[0];
    requestAnimationFrame(() => document.getElementById(`proposal-${id}`)?.focus());
  };

  const join = () =>
    startTransition(async () => {
      await joinNow(userId, challenge, participation);
      setToast(joinNotice[challenge.kind]);
    });

  const save = () => {
    writeProposal(userId, challenge.slug, draft);
    startTransition(async () => {
      await saveProposalAction(challenge.slug, draft);
      setParticipation(userId, challenge.slug, 'draft', participation);
      setToast('No hemos guardado tu borrador en tu cuenta. En la demo, queda solo en este navegador.');
    });
  };

  const send = () => {
    const found = validate(draft, file);
    if (!draft.authorship) found.authorship = 'Confirma que la propuesta es tuya para simular la entrega.';
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirst(found);
      return;
    }
    startTransition(async () => {
      await submitProposalAction(challenge.slug, draft);
      focusStatus.current = true;
      setParticipation(userId, challenge.slug, 'submitted', participation);
    });
  };

  const pickFile = (picked: File | undefined) => {
    setFile(picked);
    setErrors((current) => ({ ...current, file: checkFile(picked) }));
  };

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-fg-muted">{challenge.company.name}</p>
        <h1 className="font-heading text-h2 text-fg-heading md:text-h1">De la idea a la propuesta.</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-fg-body">{challenge.title}</p>
          <StatusBadge tone="neutral">{submitted ? 'Enviada' : 'Borrador'}</StatusBadge>
        </div>
      </header>

      {submitted || challenge.status !== 'open' ? (
        <div ref={statusRef} tabIndex={-1} className="focus:outline-none">
          <Alert tone="info" title={submitted ? 'Simulación' : 'Sin plazo abierto'}>
            {submitted
              ? 'No hemos enviado tu propuesta. En la demo, figura como enviada solo en esta sesión y no sale de este navegador.'
              : statusNote[challenge.status]}
          </Alert>
        </div>
      ) : null}

      {needsJoin ? (
        <div className="flex flex-col items-start gap-4">
          <Alert tone="info" title="Únete al challenge para escribir tu propuesta">
            Unirte es una inscripción explícita. Guardar el borrador y enviarlo vienen después.
          </Alert>
          <Button variant="primary" size="lg" disabled={pending} onClick={join}>
            Unirme al challenge
          </Button>
        </div>
      ) : null}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <fieldset disabled={locked} className="m-0 flex min-w-0 flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6 md:p-8">
          <Field label="Título de tu propuesta" htmlFor="proposal-title" required error={errors.title} hint="Una frase que diga qué propones.">
            <Input
              id="proposal-title"
              value={draft.title}
              maxLength={120}
              invalid={Boolean(errors.title)}
              onChange={(e) => change({ title: e.target.value })}
            />
          </Field>

          <Field label="Problema y evidencia" htmlFor="proposal-problem" required error={errors.problem} hint="Qué no funciona hoy y qué datos lo muestran.">
            <Textarea
              id="proposal-problem"
              rows={6}
              maxLength={600}
              value={draft.problem}
              invalid={Boolean(errors.problem)}
              onChange={(e) => change({ problem: e.target.value })}
            />
          </Field>

          <Field label="Tu propuesta" htmlFor="proposal-proposal" required error={errors.proposal} hint="Qué harías, en qué orden y con qué resultado esperado.">
            <Textarea
              id="proposal-proposal"
              rows={8}
              maxLength={1200}
              value={draft.proposal}
              invalid={Boolean(errors.proposal)}
              onChange={(e) => change({ proposal: e.target.value })}
            />
          </Field>

          <Field label="Enlace al trabajo o prototipo" htmlFor="proposal-workUrl" error={errors.workUrl} hint="Opcional. Empieza por https://">
            <Input
              id="proposal-workUrl"
              type="url"
              inputMode="url"
              placeholder="https://"
              value={draft.workUrl}
              invalid={Boolean(errors.workUrl)}
              onChange={(e) => change({ workUrl: e.target.value })}
            />
          </Field>

          <Field label="Documento de apoyo" htmlFor="proposal-file" error={errors.file} hint="Opcional. PDF o Word, hasta 10 MB. El archivo no se guarda en el borrador.">
            <input
              id="proposal-file"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => pickFile(e.target.files?.[0])}
              className="text-sm text-fg-body file:mr-3 file:cursor-pointer file:rounded-control file:border file:border-line-control file:bg-surface-card file:px-3 file:py-2 file:font-semibold file:text-fg-heading"
            />
            {file ? <span className="mt-2 block text-sm text-fg-muted">{file.name}</span> : null}
          </Field>

          <div className="flex flex-col gap-2 border-t border-line-subtle pt-6">
            <Checkbox
              id="proposal-authorship"
              label="Confirmo que la propuesta es mía. Simulación: no se envía a ninguna empresa."
              checked={draft.authorship}
              aria-invalid={errors.authorship ? true : undefined}
              aria-describedby={errors.authorship ? 'proposal-authorship-error' : undefined}
              onChange={(next) => change({ authorship: next })}
            />
            {errors.authorship ? (
              <p id="proposal-authorship-error" className="text-sm text-status-danger-text">
                {errors.authorship}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" disabled={pending} onClick={save}>
              Guardar borrador
            </Button>
            <Button type="submit" variant="primary" size="lg" disabled={pending}>
              Simular entrega
            </Button>
          </div>
        </fieldset>
      </form>

      {toast ? <SimulationNotice message={toast} onDismiss={dismiss} /> : null}
    </div>
  );
}
