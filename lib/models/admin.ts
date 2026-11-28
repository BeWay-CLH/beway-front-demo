/* View Models del backoffice de Admin CLH (bloque G, BE-063..BE-067). Solo Admin CLH los ve: ningún VM público lleva
   estos datos. Usuarios, moderación, denuncias, reclamaciones y auditoría se direccionan por `id` (DEC-011). */
import type { Role } from './session';

/* Lista con contadores por estado. `counts` ignora el estado y sí aplica la búsqueda, como en las fichas (F-02). */
export type ListVM<T, S extends string> = {
  items: T[];
  counts: Record<S | 'all', number>;
};

/* Usuarios (BE-063). Sin correo, teléfono ni datos de contacto: esta vista no los necesita. */
export type AdminUserStatus = 'active' | 'suspended';

export type AdminUserVM = {
  id: string;
  username: string;
  displayName: string;
  headline: string;
  roles: Role[];
  status: AdminUserStatus;
  createdAt: string;
  lastActiveAt: string;
};

export type AdminUserFilter = { q?: string; status?: AdminUserStatus };

/* Moderación de retos y oportunidades (BE-064). Publicación = estado de la convocatoria; moderación = si el catálogo la muestra. */
export type ContentKind = 'challenge' | 'opportunity';
export type ModerationStatus = 'approved' | 'in-review' | 'hidden';
export type PublicationStatus = 'open' | 'soon' | 'closed';

export type AdminContentVM = {
  id: string;
  kind: ContentKind;
  title: string;
  companyName: string;
  publication: PublicationStatus;
  moderation: ModerationStatus;
  /* AAAA-MM-DD o null = "Según convocatoria" (solo retos). */
  deadline: string | null;
};

export type ContentFilter = { q?: string; status?: ModerationStatus };

/* Comunidad (BE-065). La denuncia no muestra quién denunció: la persona que denuncia queda anónima para quien modera. */
export type ReportReason = 'spam' | 'offensive' | 'off-topic' | 'other';
export type ReportStatus = 'open' | 'hidden' | 'kept';

export type CommunityReportVM = {
  id: string;
  reason: ReportReason;
  reportedAt: string;
  status: ReportStatus;
  /* Conversación o respuesta denunciada, con el texto que se ve hoy. */
  kind: 'topic' | 'reply';
  topicTitle: string;
  topicSlug: string;
  targetAuthor: string;
  targetText: string;
};

/* Reclamaciones de ficha (BE-066). El motivo solo es obligatorio al rechazar. */
export type ClaimStatus = 'pending' | 'approved' | 'rejected';

export type ClaimVM = {
  id: string;
  companyId: string;
  companyName: string;
  requester: string;
  requesterRole: string;
  evidence: string[];
  submittedAt: string;
  status: ClaimStatus;
  decisionReason?: string;
};

/* Reportes agregados (BE-067). Todo es de ejemplo y la pantalla lo rotula así. */
export type AdminReportsVM = {
  period: string;
  kpis: { icon: string; value: number; label: string }[];
  monthly: { month: string; signups: number; applications: number; proposals: number }[];
  byCategory: { label: string; value: number }[];
};

/* Auditoría privada de una ficha (BE-067). Entradas de la más reciente a la más antigua. */
export type AuditAction = 'created' | 'edited' | 'sent-to-review' | 'approved' | 'changes-requested' | 'archived';

export type AuditEntryVM = {
  id: string;
  /* Fecha y hora: AAAA-MM-DD HH:MM. */
  at: string;
  actor: string;
  action: AuditAction;
  changes: { field: string; before: string; after: string }[];
};

export type CompanyAuditVM = {
  company: { id: string; name: string; slug: string };
  entries: AuditEntryVM[];
};
