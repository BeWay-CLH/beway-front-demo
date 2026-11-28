import Link from 'next/link';
import { Button, Dialog } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/format';
import type { CourseSummaryVM, CredentialVM } from '@/lib/models/course';

/* Acreditación completada (ficha 15): programa, empresa, titular y emisor. Solo existe con una credencial registrada
   (DEC-048). Muestra lo que dice el emisor y no declara validez académica. Usa el Dialog del DS: foco y cierre incluidos. */
export function AccreditationDialog({
  course,
  credential,
  displayName,
  onClose,
}: {
  course: CourseSummaryVM;
  credential: CredentialVM;
  displayName: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      title="Acreditación completada"
      width={520}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button as={Link} href="/talent/profile" variant="primary" iconAfter="arrow-right">
            Ver en Mi perfil
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <StatusBadge tone="neutral">Ejemplo</StatusBadge>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          <dt className="text-fg-muted">Programa</dt>
          <dd className="text-fg-body">{course.title}</dd>
          <dt className="text-fg-muted">Empresa</dt>
          <dd className="text-fg-body">{course.provider}</dd>
          <dt className="text-fg-muted">Titular</dt>
          <dd className="text-fg-body">{displayName}</dd>
          <dt className="text-fg-muted">Emisor</dt>
          <dd className="text-fg-body">{credential.issuer}</dd>
          <dt className="text-fg-muted">Fecha</dt>
          <dd className="text-fg-body">{formatDate(credential.issuedAt)}</dd>
          <dt className="text-fg-muted">Estado</dt>
          <dd className="text-fg-body">Emitida</dd>
        </dl>
        <p className="text-sm text-fg-muted">BeWay muestra la acreditación tal como la registró su emisor. No declaramos validez académica.</p>
      </div>
    </Dialog>
  );
}
