'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, EmptyState, type TableColumn } from '@ds';
import { decideReport } from '@/lib/actions/admin';
import { formatDate } from '@/lib/format';
import type { CommunityReportVM, ListVM, ReportStatus } from '@/lib/models/admin';
import { ActionDialog } from './ActionDialog';
import { AdminFilterBar, tabsOf } from './AdminFilterBar';
import { RecordTable } from './RecordTable';
import { StatusBadgeView, reasonLabel, reportView } from './labels';

/* Denuncias de la comunidad (BE-065). Ocultar retira el texto de la vista pública; mantener cierra la denuncia.
   Las dos son simulaciones con Dialog (DEC-006) y solo se ofrecen mientras la denuncia está pendiente. */
const labels = { open: 'Pendientes', hidden: 'Ocultas', kept: 'Mantenidas' };

type Target = { report: CommunityReportVM; decision: 'hide' | 'keep' };

export function ReportsList({
  items,
  counts,
  status,
}: {
  items: CommunityReportVM[];
  counts: ListVM<CommunityReportVM, ReportStatus>['counts'];
  status: string;
}) {
  const [target, setTarget] = useState<Target | null>(null);

  const actions = (r: CommunityReportVM) =>
    r.status === 'open' ? (
      <span className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => setTarget({ report: r, decision: 'hide' })}>
          Ocultar contenido
        </Button>
        <Button variant="outline" size="sm" onClick={() => setTarget({ report: r, decision: 'keep' })}>
          Mantener
        </Button>
      </span>
    ) : null;

  const content = (r: CommunityReportVM) => (
    <span className="flex min-w-0 flex-col gap-1">
      <Link href={`/talent/community/${r.topicSlug}`} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
        {r.kind === 'reply' ? `Respuesta en "${r.topicTitle}"` : r.topicTitle}
      </Link>
      <span className="line-clamp-2 text-sm text-fg-muted">{r.targetText}</span>
    </span>
  );

  const columns: TableColumn<CommunityReportVM>[] = [
    { key: 'content', header: 'Contenido denunciado', render: content },
    { key: 'reason', header: 'Motivo', width: '10rem', render: (r) => reasonLabel[r.reason] },
    { key: 'author', header: 'Autor', render: (r) => r.targetAuthor },
    { key: 'reportedAt', header: 'Denuncia', render: (r) => formatDate(r.reportedAt) },
    { key: 'status', header: 'Estado', width: '10rem', render: (r) => <StatusBadgeView view={reportView[r.status]} /> },
    { key: 'actions', header: 'Acciones', width: '14rem', render: actions },
  ];

  const hiding = target?.decision === 'hide';

  return (
    <>
      <AdminFilterBar label="Estado de la denuncia" tabs={tabsOf(labels, counts)} status={status} q="">
        <RecordTable
          columns={columns}
          rows={items}
          empty={<EmptyState icon="inbox" title="No hay denuncias con este filtro" description="Cuando alguien denuncie una conversación, aparecerá aquí." />}
          card={(r) => (
            <div className="flex flex-col gap-3">
              <StatusBadgeView view={reportView[r.status]} />
              {content(r)}
              <p className="text-sm text-fg-muted">
                {reasonLabel[r.reason]} · Autor: {r.targetAuthor} · {formatDate(r.reportedAt)}
              </p>
              {actions(r)}
            </div>
          )}
        />
      </AdminFilterBar>

      <ActionDialog
        open={target !== null}
        title={hiding ? 'Ocultar contenido' : 'Mantener contenido'}
        description={
          hiding
            ? 'El texto deja de verse en la comunidad y la denuncia se cierra.'
            : 'La denuncia se cierra y el texto sigue visible en la comunidad.'
        }
        confirmLabel={hiding ? 'Ocultar contenido' : 'Mantener'}
        done={
          hiding
            ? 'Simulación: el texto sigue visible en la demo. Nada cambia de verdad.'
            : 'Simulación: la denuncia no se cierra de verdad en la demo.'
        }
        onConfirm={async () => {
          if (target) await decideReport(target.report.id, target.decision);
        }}
        onClose={() => setTarget(null)}
      />
    </>
  );
}
