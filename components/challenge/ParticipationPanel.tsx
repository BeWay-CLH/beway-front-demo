'use client';

import { useCallback, useState, useTransition } from 'react';
import Link from 'next/link';
import { Button } from '@ds';
import { SimulationNotice } from '@/components/SimulationNotice';
import type { ChallengeDetailVM } from '@/lib/models/challenge';
import { deadlineText, joinNotice, participationLabel } from './challenge-labels';
import { effectiveParticipation, joinNow, useParticipationOverrides } from './challenge-store';

/* Lateral "Tu participación." (fichas 17 y 20). Unirse o empezar es explícito y simulado: entrar a la ficha nunca crea
   nada. Con participación, la acción pasa a continuar y no se crea otra. */
export function ParticipationPanel({ userId, challenge }: { userId: string; challenge: ChallengeDetailVM }) {
  const overrides = useParticipationOverrides(userId);
  const participation = effectiveParticipation(challenge.participation, overrides, challenge.slug);
  const [toast, setToast] = useState<string>();
  const [pending, startTransition] = useTransition();
  const dismiss = useCallback(() => setToast(undefined), []);
  const isMini = challenge.kind === 'miniproject';
  const open = challenge.status === 'open';
  const started = participation !== 'none';

  const join = () =>
    startTransition(async () => {
      await joinNow(userId, challenge, participation);
      setToast(joinNotice[challenge.kind]);
    });

  const action = started ? (
    isMini ? (
      <Button as={Link} href="#briefing" variant="outline" size="lg" fullWidth iconAfter="arrow-right">
        Continuar proyecto
      </Button>
    ) : (
      <Button
        as={Link}
        href={`/talent/challenges/${challenge.slug}/submit`}
        size="lg"
        fullWidth
        iconAfter="arrow-right"
        variant={participation === 'draft' ? 'primary' : 'outline'}
      >
        {participation === 'draft' ? 'Continuar borrador' : 'Ver mi propuesta'}
      </Button>
    )
  ) : (
    <Button variant="primary" size="lg" fullWidth disabled={!open || pending} onClick={join}>
      {isMini ? 'Comenzar proyecto' : 'Unirme al challenge'}
    </Button>
  );

  return (
    <>
      <section aria-labelledby="participation-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6">
        <h2 id="participation-title" className="font-heading text-h3 text-fg-heading">
          Tu participación.
        </h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          <dt className="text-fg-muted">Empresa</dt>
          <dd>
            <Link href={`/companies/${challenge.company.slug}`} className="font-semibold text-fg-heading hover:text-fg-accent">
              {challenge.company.name}
            </Link>
          </dd>
          <dt className="text-fg-muted">Formato</dt>
          <dd className="text-fg-body">{challenge.format}</dd>
          <dt className="text-fg-muted">Plazo</dt>
          <dd className="text-fg-body">{deadlineText(challenge.status, challenge.deadline)}</dd>
          <dt className="text-fg-muted">Estado</dt>
          <dd className="text-fg-body">{participationLabel[participation]}</dd>
        </dl>
        {action}
        {!started && !open ? (
          <p className="text-sm text-fg-muted">
            {challenge.status === 'closed' ? 'Este plazo ya ha cerrado.' : 'Todavía no admite inscripciones.'}
          </p>
        ) : null}
        {!isMini ? (
          <Link href="#briefing" className="self-start text-sm font-semibold text-fg-accent underline-offset-4 hover:underline">
            Ver briefing en la ficha
          </Link>
        ) : null}
      </section>

      {toast ? <SimulationNotice message={toast} onDismiss={dismiss} /> : null}
    </>
  );
}
