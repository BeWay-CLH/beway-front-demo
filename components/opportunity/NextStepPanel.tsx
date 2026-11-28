'use client';

import { Button, SectionLabel } from '@ds';
import { NavButton } from '@/components/NavButton';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/format';
import type { OpportunityCardVM } from '@/lib/models/opportunity';
import { modalityLabel, typeLabel } from './opportunity-labels';
import { toggleSaved, useAppliedSlugs, useSavedSlugs } from './opportunity-store';

/* Lateral "Tu próximo paso" de la ficha de oportunidad (ficha 28). "Preparar candidatura" conserva la oportunidad por su
   slug en la ruta. Guardar es local a la sesión del navegador (DEC-052); la etiqueta es fija y aria-pressed dice el estado. */
export function NextStepPanel({ userId, opportunity: o }: { userId: string; opportunity: OpportunityCardVM }) {
  const saved = useSavedSlugs(userId).includes(o.slug);
  const applied = useAppliedSlugs(userId).includes(o.slug);

  const facts = [
    { label: 'Modalidad', value: modalityLabel[o.modality] },
    { label: 'Tipo', value: typeLabel[o.type] },
    { label: 'Lugar', value: o.location },
    { label: 'Cierre', value: formatDate(o.closesAt) },
  ];

  return (
    <section aria-labelledby="next-step" className="flex flex-col gap-5 rounded-card border border-line-accent-subtle bg-surface-accent-subtle p-6">
      <SectionLabel>Tu próximo paso</SectionLabel>
      <h2 id="next-step" className="text-h3 font-heading text-fg-heading">
        Muéstrales lo que puedes aportar.
      </h2>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {facts.map((f) => (
          <div key={f.label} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-fg-muted">{f.label}</dt>
            <dd className="break-words text-sm font-semibold text-fg-heading">{f.value}</dd>
          </div>
        ))}
      </dl>

      {applied ? (
        <div>
          <StatusBadge tone="success" icon="check">
            Candidatura simulada
          </StatusBadge>
        </div>
      ) : null}

      <NavButton href={`/talent/opportunities/${o.slug}/apply`} size="lg" iconAfter="arrow-right" fullWidth>
        {applied ? 'Ver candidatura' : 'Preparar candidatura'}
      </NavButton>

      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          fullWidth
          icon={saved ? 'bookmark-check' : 'bookmark'}
          aria-pressed={saved}
          onClick={() => toggleSaved(userId, o.slug, !saved)}
        >
          Guardar para después
        </Button>
        <p className="text-xs text-fg-muted">Se guarda solo en esta sesión del navegador.</p>
      </div>
    </section>
  );
}
