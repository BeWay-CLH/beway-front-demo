'use client';

import { IconButton, Tag } from '@ds';
import { NavButton } from '@/components/NavButton';
import { StatusBadge } from '@/components/StatusBadge';
import type { OpportunityCardVM } from '@/lib/models/opportunity';
import { closesText, modalityLabel, typeLabel } from './opportunity-labels';
import { toggleSaved } from './opportunity-store';

/* Tarjeta de oportunidad (ficha 27): empresa y marcador arriba, título, pills, lugar y cierre, y "Ver oportunidad" al pie.
   El marcador guarda solo en esta sesión del navegador (DEC-052). */
export function OpportunityCard({
  opportunity: o,
  userId,
  saved,
  applied,
}: {
  opportunity: OpportunityCardVM;
  userId: string;
  saved: boolean;
  applied: boolean;
}) {
  const { company } = o;
  return (
    <article className="flex h-full w-full flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 flex-none items-center justify-center overflow-hidden rounded-control border border-line-subtle bg-white">
            {company.logo ? (
              <img src={company.logo} alt="" className="max-h-[78%] max-w-[78%] object-contain" />
            ) : (
              <span aria-hidden="true" className="font-heading text-fg-heading">{company.name[0]}</span>
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-fg-heading">{company.name}</p>
            <p className="truncate text-xs text-fg-muted">{company.category}</p>
          </div>
        </div>
        <IconButton
          icon={saved ? 'bookmark-check' : 'bookmark'}
          label={`Guardar: ${o.title}`}
          variant="outline"
          size="sm"
          aria-pressed={saved}
          onClick={() => toggleSaved(userId, o.slug, !saved)}
        />
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <h2 className="text-h3 font-heading text-fg-heading">{o.title}</h2>
        <div className="flex flex-wrap gap-2">
          <Tag>{modalityLabel[o.modality]}</Tag>
          <Tag>{typeLabel[o.type]}</Tag>
        </div>
        <p className="text-sm text-fg-muted">{`${o.location} · ${closesText(o)}`}</p>
        <p className="text-fg-body">{o.summary}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="neutral">Ejemplo</StatusBadge>
          {applied ? (
            <StatusBadge tone="success" icon="check">
              Candidatura simulada
            </StatusBadge>
          ) : null}
        </div>
        <NavButton href={`/talent/opportunities/${o.slug}`} variant="outline" size="sm" iconAfter="arrow-right">
          Ver oportunidad
        </NavButton>
      </div>
    </article>
  );
}
