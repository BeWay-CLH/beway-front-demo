import type { BadgeProps } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import type {
  AdminUserStatus,
  AuditAction,
  ClaimStatus,
  ModerationStatus,
  PublicationStatus,
  ReportReason,
  ReportStatus,
} from '@/lib/models/admin';
import type { Role } from '@/lib/models/session';

/* Etiquetas y tonos del backoffice de Admin CLH (bloque G). Un sello por fila; el tono sigue la regla de estados del DS:
   verde para lo activo o aprobado, aviso para lo que espera, rojo para lo suspendido u oculto, neutro para lo cerrado. */

type Tone = NonNullable<BadgeProps['tone']>;
type View = { label: string; tone: Tone };

export const userView: Record<AdminUserStatus, View> = {
  active: { label: 'Activa', tone: 'success' },
  suspended: { label: 'Suspendida', tone: 'danger' },
};

export const moderationView: Record<ModerationStatus, View> = {
  approved: { label: 'Aprobado', tone: 'success' },
  'in-review': { label: 'En revisión', tone: 'warning' },
  hidden: { label: 'Oculto', tone: 'danger' },
};

export const publicationView: Record<PublicationStatus, View> = {
  open: { label: 'Abierto', tone: 'success' },
  soon: { label: 'Próximamente', tone: 'accent' },
  closed: { label: 'Cerrado', tone: 'neutral' },
};

export const reportView: Record<ReportStatus, View> = {
  open: { label: 'Pendiente', tone: 'warning' },
  hidden: { label: 'Contenido oculto', tone: 'danger' },
  kept: { label: 'Mantenido', tone: 'neutral' },
};

export const claimView: Record<ClaimStatus, View> = {
  pending: { label: 'Pendiente', tone: 'warning' },
  approved: { label: 'Aprobada', tone: 'success' },
  rejected: { label: 'Rechazada', tone: 'danger' },
};

export const reasonLabel: Record<ReportReason, string> = {
  spam: 'Spam',
  offensive: 'Insultos o acoso',
  'off-topic': 'Fuera de tema',
  other: 'Otro motivo',
};

export const roleLabel: Record<Role, string> = {
  talent: 'Talent',
  company: 'Empresa',
  admin: 'Admin CLH',
};

const roleTone: Record<Role, Tone> = { talent: 'neutral', company: 'accent', admin: 'navy' };

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  created: 'Ficha creada',
  edited: 'Contenido editado',
  'sent-to-review': 'Enviada a revisión',
  approved: 'Aprobada y publicada',
  'changes-requested': 'Cambios pedidos',
  archived: 'Archivada',
};

export function StatusBadgeView({ view }: { view: View }) {
  return <StatusBadge tone={view.tone}>{view.label}</StatusBadge>;
}

export function RoleBadges({ roles }: { roles: Role[] }) {
  return (
    <span className="flex flex-wrap gap-2">
      {roles.map((role) => (
        <StatusBadge key={role} tone={roleTone[role]}>
          {roleLabel[role]}
        </StatusBadge>
      ))}
    </span>
  );
}
