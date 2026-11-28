'use client';

import { useState } from 'react';
import { Alert, Button, EmptyState, type TableColumn } from '@ds';
import { formatDate } from '@/lib/format';
import type { AdminContentVM, ContentKind, ListVM, ModerationStatus } from '@/lib/models/admin';
import { moderateContent } from '@/lib/actions/admin';
import { ActionDialog } from './ActionDialog';
import { AdminFilterBar, tabsOf } from './AdminFilterBar';
import { RecordTable } from './RecordTable';
import { StatusBadgeView, moderationView, publicationView } from './labels';

/* Moderación de retos y oportunidades (BE-064). Ocultar o aprobar en el catálogo es una simulación con Dialog (DEC-006).
   Lo aprobado ofrece "Ocultar"; lo oculto ofrece "Aprobar"; lo que está en revisión ofrece las dos. */
const labels = { all: 'Todos', approved: 'Aprobados', 'in-review': 'En revisión', hidden: 'Ocultos' };

/* Frases completas por tipo: artículo, género y plural van con la palabra, no con una "s" pegada. */
const copy: Record<ContentKind, { header: string; article: string; noun: string; plural: string; hidden: string }> = {
  challenge: { header: 'Reto', article: 'este', noun: 'reto', plural: 'retos', hidden: 'oculto' },
  opportunity: { header: 'Oportunidad', article: 'esta', noun: 'oportunidad', plural: 'oportunidades', hidden: 'oculta' },
};

type Target = { row: AdminContentVM; next: Exclude<ModerationStatus, 'in-review'> };

export function ContentModerationList({
  kind,
  items,
  counts,
  q,
  status,
}: {
  kind: ContentKind;
  items: AdminContentVM[];
  counts: ListVM<AdminContentVM, ModerationStatus>['counts'];
  q: string;
  status: string;
}) {
  const [target, setTarget] = useState<Target | null>(null);
  const c = copy[kind];
  const hiding = target?.next === 'hidden';

  const actions = (row: AdminContentVM) =>
    row.moderation === 'in-review' ? (
      <span className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => setTarget({ row, next: 'approved' })}>
          Aprobar
        </Button>
        <Button variant="outline" size="sm" onClick={() => setTarget({ row, next: 'hidden' })}>
          Ocultar
        </Button>
      </span>
    ) : (
      <Button
        variant="outline"
        size="sm"
        onClick={() => setTarget({ row, next: row.moderation === 'approved' ? 'hidden' : 'approved' })}
      >
        {row.moderation === 'approved' ? 'Ocultar' : 'Aprobar'}
      </Button>
    );

  const columns: TableColumn<AdminContentVM>[] = [
    {
      key: 'title',
      header: c.header,
      render: (r) => (
        <span className="flex flex-col gap-0.5">
          <span className="font-semibold text-fg-heading">{r.title}</span>
          <span className="text-sm text-fg-muted">{r.companyName}</span>
        </span>
      ),
    },
    { key: 'publication', header: 'Publicación', width: '11rem', render: (r) => <StatusBadgeView view={publicationView[r.publication]} /> },
    { key: 'moderation', header: 'Moderación', width: '10rem', render: (r) => <StatusBadgeView view={moderationView[r.moderation]} /> },
    { key: 'deadline', header: 'Plazo', width: '10rem', render: (r) => (r.deadline ? formatDate(r.deadline) : 'Según convocatoria') },
    { key: 'action', header: 'Acciones', width: '14rem', align: 'right', render: actions },
  ];

  return (
    <>
      <AdminFilterBar label="Estado de moderación" tabs={tabsOf(labels, counts)} status={status} q={q} search="Busca por título o empresa">
        <RecordTable
          columns={columns}
          rows={items}
          empty={<EmptyState icon="search-x" title={`No hay ${c.plural} con este filtro`} description="Cambia la búsqueda o mira todos." />}
          card={(r) => (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-fg-heading">{r.title}</span>
                <span className="text-sm text-fg-muted">{r.companyName}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadgeView view={publicationView[r.publication]} />
                <StatusBadgeView view={moderationView[r.moderation]} />
              </div>
              <p className="text-sm text-fg-muted">Plazo: {r.deadline ? formatDate(r.deadline) : 'Según convocatoria'}</p>
              <div>{actions(r)}</div>
            </div>
          )}
        />
      </AdminFilterBar>

      <ActionDialog
        open={target !== null}
        title={hiding ? `Ocultar ${c.article} ${c.noun}` : `Aprobar ${c.article} ${c.noun}`}
        description={
          target
            ? hiding
              ? `"${target.row.title}" deja de aparecer en el catálogo público.`
              : `"${target.row.title}" se muestra en el catálogo público.`
            : ''
        }
        confirmLabel={hiding ? 'Ocultar' : 'Aprobar'}
        done={
          target
            ? hiding
              ? `Simulación: "${target.row.title}" sigue en el catálogo. En la demo, nada cambia.`
              : `Simulación: "${target.row.title}" sigue fuera del catálogo. En la demo, nada cambia.`
            : ''
        }
        onConfirm={async () => {
          if (target) await moderateContent(kind, target.row.id, target.next);
        }}
        onClose={() => setTarget(null)}
      >
        {hiding ? <Alert tone="info">Mientras esté {c.hidden}, nadie fuera de Admin CLH lo verá.</Alert> : null}
      </ActionDialog>
    </>
  );
}
