'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, EmptyState, Field, Textarea, type TableColumn } from '@ds';
import { decideClaim } from '@/lib/actions/admin';
import { formatDate } from '@/lib/format';
import type { ClaimStatus, ClaimVM, ListVM } from '@/lib/models/admin';
import { ActionDialog } from './ActionDialog';
import { AdminFilterBar, tabsOf } from './AdminFilterBar';
import { RecordTable } from './RecordTable';
import { StatusBadgeView, claimView } from './labels';

/* Solicitudes de reclamación de ficha (BE-066). Aprobar o rechazar son simulaciones con Dialog (DEC-006).
   Rechazar exige un motivo escrito; aprobar no. El motivo queda en la solicitud, no llega a nadie en la demo. */
const labels = { pending: 'Pendientes', approved: 'Aprobadas', rejected: 'Rechazadas' };

type Target = { claim: ClaimVM; decision: 'approve' | 'reject' };

export function ClaimsList({
  items,
  counts,
  status,
}: {
  items: ClaimVM[];
  counts: ListVM<ClaimVM, ClaimStatus>['counts'];
  status: string;
}) {
  const [target, setTarget] = useState<Target | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);

  const open = (claim: ClaimVM, decision: Target['decision']) => {
    setReason('');
    setReasonError(false);
    setTarget({ claim, decision });
  };

  const actions = (c: ClaimVM) =>
    c.status === 'pending' ? (
      <span className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => open(c, 'approve')}>
          Aprobar
        </Button>
        <Button variant="outline" size="sm" onClick={() => open(c, 'reject')}>
          Rechazar
        </Button>
      </span>
    ) : (
      <span className="text-sm text-fg-muted">{c.decisionReason}</span>
    );

  const company = (c: ClaimVM) => (
    <Link href={`/admin/companies/${c.companyId}/edit`} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
      {c.companyName}
    </Link>
  );

  const columns: TableColumn<ClaimVM>[] = [
    { key: 'company', header: 'Empresa', render: company },
    {
      key: 'requester',
      header: 'Solicitante',
      render: (c) => (
        <span className="flex flex-col gap-0.5">
          <span>{c.requester}</span>
          <span className="text-sm text-fg-muted">{c.requesterRole}</span>
        </span>
      ),
    },
    { key: 'evidence', header: 'Pruebas', render: (c) => <span className="text-sm">{c.evidence.join('. ')}.</span> },
    { key: 'submittedAt', header: 'Enviada', width: '9rem', render: (c) => formatDate(c.submittedAt) },
    { key: 'status', header: 'Estado', width: '10rem', render: (c) => <StatusBadgeView view={claimView[c.status]} /> },
    { key: 'actions', header: 'Acciones', width: '14rem', render: actions },
  ];

  const rejecting = target?.decision === 'reject';

  /* Un motivo vacío marca el campo y lleva el foco a él; el diálogo sigue abierto ('reason-required' no sale como aviso). */
  const confirm = async () => {
    if (!target) return;
    if (rejecting && !reason.trim()) {
      setReasonError(true);
      document.getElementById('claim-reason')?.focus();
      throw new Error('reason-required');
    }
    await decideClaim(target.claim.id, target.decision, reason);
  };

  return (
    <>
      <AdminFilterBar label="Estado de la solicitud" tabs={tabsOf(labels, counts)} status={status} q="">
        <RecordTable
          columns={columns}
          rows={items}
          empty={<EmptyState icon="inbox" title="No hay solicitudes con este filtro" description="Cuando un representante pida gestionar una ficha, aparecerá aquí." />}
          card={(c) => (
            <div className="flex flex-col gap-3">
              <StatusBadgeView view={claimView[c.status]} />
              {company(c)}
              <p className="text-sm text-fg-muted">
                {c.requester} · {c.requesterRole} · Enviada el {formatDate(c.submittedAt)}
              </p>
              <p className="text-sm">{c.evidence.join('. ')}.</p>
              {actions(c)}
            </div>
          )}
        />
      </AdminFilterBar>

      <ActionDialog
        open={target !== null}
        title={rejecting ? 'Rechazar la solicitud' : 'Aprobar la solicitud'}
        description={
          target
            ? rejecting
              ? `La solicitud de ${target.claim.requester} para ${target.claim.companyName} queda rechazada con el motivo que escribas.`
              : `${target.claim.requester} pasará a gestionar la ficha de ${target.claim.companyName}.`
            : ''
        }
        confirmLabel={rejecting ? 'Rechazar solicitud' : 'Aprobar solicitud'}
        done={
          rejecting
            ? 'Simulación: el motivo no llega a la persona solicitante en la demo.'
            : 'Simulación: la ficha no cambia de gestión en la demo.'
        }
        onConfirm={confirm}
        onClose={() => setTarget(null)}
      >
        {rejecting ? (
          <Field
            label="Motivo del rechazo"
            htmlFor="claim-reason"
            required
            error={reasonError ? 'Escribe el motivo del rechazo.' : undefined}
          >
            <Textarea
              id="claim-reason"
              rows={4}
              invalid={reasonError}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError(false);
              }}
            />
          </Field>
        ) : null}
      </ActionDialog>
    </>
  );
}
