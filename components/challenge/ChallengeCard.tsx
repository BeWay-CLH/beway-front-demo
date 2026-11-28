'use client';

import Link from 'next/link';
import { Button } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import type { ChallengeVM } from '@/lib/models/challenge';
import { deadlineText, statusBadge } from './challenge-labels';

/* Tarjeta de challenge (ficha 16). Portada de marca sobre el fondo corporativo: logo en una ficha blanca, título y "01" como marca de
   agua. El cuerpo lleva sector y estado en una misma línea, la descripción y el plazo. El CTA cambia con la participación: sin ella
   "Conocer el challenge"; con ella "Continuar mi propuesta". El CTA es el único enlace de la tarjeta. El catálogo le pasa `started`. */
export function ChallengeCard({ challenge, index, started }: { challenge: ChallengeVM; index: number; started: boolean }) {
  const href = `/talent/challenges/${challenge.slug}`;
  const badge = statusBadge[challenge.status];

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line-subtle bg-surface-card">
      <div className="relative flex min-h-40 flex-col justify-between gap-4 overflow-hidden bg-surface-inverse p-5">
        <span aria-hidden="true" className="pointer-events-none absolute -right-1 -bottom-6 select-none font-heading text-[7rem] font-bold leading-none text-fg-on-inverse-muted opacity-20">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="relative flex h-10 w-fit items-center rounded-control border border-line-subtle bg-white px-3">
          <img src={challenge.company.logo} alt={`Logotipo de ${challenge.company.name}`} className="max-h-7 w-auto max-w-32 object-contain" />
        </span>
        <h3 className="relative font-heading text-h3 text-fg-on-inverse">{challenge.title}</h3>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
          <span>{challenge.sector}</span>
          <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
        </div>
        <p className="text-fg-body">{challenge.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-2 text-sm text-fg-muted">
          <span>Briefing y entregables</span>
          <span>{deadlineText(challenge.status, challenge.deadline)}</span>
        </div>
        <Button
          as={Link}
          href={href}
          variant={started ? 'secondary' : 'outline'}
          fullWidth
          iconAfter="arrow-right"
          aria-label={`${started ? 'Continuar mi propuesta' : 'Conocer el challenge'}: ${challenge.title}`}
        >
          {started ? 'Continuar mi propuesta' : 'Conocer el challenge'}
        </Button>
      </div>
    </article>
  );
}
