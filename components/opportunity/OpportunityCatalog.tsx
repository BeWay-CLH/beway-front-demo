'use client';

import { useSyncExternalStore } from 'react';
import { Alert, EmptyState } from '@ds';
import { NavButton } from '@/components/NavButton';
import type { OpportunityCardVM, OpportunityFilter } from '@/lib/models/opportunity';
import { OpportunityCard } from './OpportunityCard';
import { OpportunityFilters } from './OpportunityFilters';
import { opportunityQuery } from './opportunity-labels';
import { useAppliedSlugs, useSavedSlugs } from './opportunity-store';

/* Falso en el servidor y en la primera pintura, verdadero ya en el navegador: así la vista de guardadas no enseña un vacío
   antes de leer lo guardado. */
const noSubscribe = () => () => {};
const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false);

/* Catálogo de oportunidades (07.1, ficha 27): banda de ejemplo, filtros, resultados y la vista de guardadas. Los filtros
   llegan ya aplicados desde el servidor; "guardadas" depende del navegador, así que esa vista se filtra aquí. */
export function OpportunityCatalog({
  userId,
  items,
  total,
  companies,
  filter,
  savedView,
}: {
  userId: string;
  items: OpportunityCardVM[];
  total: number;
  companies: { slug: string; name: string }[];
  filter: OpportunityFilter;
  savedView: boolean;
}) {
  const hydrated = useHydrated();
  const saved = useSavedSlugs(userId);
  const applied = useAppliedSlugs(userId);
  const shown = savedView ? items.filter((o) => saved.includes(o.slug)) : items;
  const ready = !savedView || hydrated;

  const empty = savedView
    ? saved.length === 0
      ? {
          icon: 'bookmark',
          title: 'Todavía no has guardado oportunidades.',
          description: 'Guarda las que te interesen y las verás aquí.',
          action: (
            <NavButton href="/talent/opportunities" variant="outline">
              Explorar oportunidades
            </NavButton>
          ),
        }
      : {
          icon: 'search',
          title: 'Ninguna guardada coincide con estos filtros.',
          description: 'Cambia los filtros o quítalos para ver todas tus guardadas.',
          action: (
            <NavButton href="/talent/opportunities?saved=1" variant="outline">
              Limpiar filtros
            </NavButton>
          ),
        }
    : {
        icon: 'search',
        title: 'No hay oportunidades con estos filtros.',
        description: 'Prueba otra empresa o cambia tu búsqueda.',
        action: (
          <NavButton href="/talent/opportunities" variant="outline">
            Limpiar filtros
          </NavButton>
        ),
      };

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="opp-progress" className="flex flex-wrap items-baseline gap-x-6 gap-y-2 rounded-card border border-line-subtle bg-surface-card px-5 py-4">
        <h2 id="opp-progress" className="font-heading text-h3 text-fg-heading">
          Mi progreso
        </h2>
        <p className="text-sm text-fg-muted">Guardadas: {hydrated ? saved.length : '—'}</p>
        <p className="text-sm text-fg-muted">Candidaturas simuladas: {hydrated ? applied.length : '—'}</p>
      </section>

      <OpportunityFilters key={filter.q ?? ''} filter={filter} saved={savedView} companies={companies} />

      <Alert tone="info" title="Ejemplo">
        Estas oportunidades son de ejemplo. En la demo ninguna candidatura llega a la empresa.
      </Alert>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted" aria-live="polite">
          {!ready
            ? null
            : savedView
              ? `Guardadas: ${shown.length}`
              : `Mostrando ${shown.length} de ${total} ${total === 1 ? 'oportunidad' : 'oportunidades'}`}
        </p>
        <NavButton
          href={`/talent/opportunities${opportunityQuery({ ...filter, saved: !savedView })}`}
          variant="ghost"
          size="sm"
          icon={savedView ? 'arrow-left' : 'bookmark'}
        >
          {savedView ? 'Ver todas' : 'Ver guardadas'}
        </NavButton>
      </div>

      {!ready ? null : shown.length > 0 ? (
        <ul className="grid gap-[18px] md:grid-cols-2">
          {shown.map((o) => (
            <li key={o.id} className="flex">
              <OpportunityCard opportunity={o} userId={userId} saved={saved.includes(o.slug)} applied={applied.includes(o.slug)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-card border border-line-subtle bg-surface-card p-6">
          <EmptyState tone="neutral" icon={empty.icon} title={empty.title} description={empty.description} action={empty.action} />
        </div>
      )}
    </div>
  );
}
