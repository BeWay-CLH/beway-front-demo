import type { AdminUserVM, AuditAction, ClaimStatus, ModerationStatus, ReportReason, ReportStatus } from '@/lib/models/admin';

/* Datos ficticios del backoffice de Admin CLH (bloque G). La demo lo rotula como "Datos de ejemplo". Ninguna persona es real
   y no hay correos ni teléfonos: la vista de usuarios no los muestra.
   TODO(seed): sustituir por cuentas, moderación, denuncias, reclamaciones y auditoría reales cuando exista el backend.
   Lucía (admin) y Marcos (solo talent) son las cuentas de la demo (data/fixtures/accounts.ts). Las denuncias apuntan a
   conversaciones y respuestas de data/fixtures/community.ts; las reclamaciones, a empresas de data/fixtures/companies.ts. */

export const adminUserRecords: AdminUserVM[] = [
  {
    id: 'usr-lucia-martin',
    username: 'lucia-martin',
    displayName: 'Lucía Martín',
    headline: 'Analista de datos junior',
    roles: ['talent', 'admin'],
    status: 'active',
    createdAt: '2026-03-04',
    lastActiveAt: '2026-11-26',
  },
  {
    id: 'usr-marcos-gil',
    username: 'marcos-gil',
    displayName: 'Marcos Gil',
    headline: 'Estudiante de ingeniería industrial',
    roles: ['talent'],
    status: 'active',
    createdAt: '2026-05-19',
    lastActiveAt: '2026-11-22',
  },
  {
    id: 'usr-ana-ruiz',
    username: 'ana-ruiz',
    displayName: 'Ana Ruiz',
    headline: 'Diseñadora de servicios',
    roles: ['talent'],
    status: 'active',
    createdAt: '2026-06-02',
    lastActiveAt: '2026-11-25',
  },
  {
    id: 'usr-pablo-rey',
    username: 'pablo-rey',
    displayName: 'Pablo Rey',
    headline: 'Técnico de sistemas',
    roles: ['talent'],
    status: 'suspended',
    createdAt: '2026-04-11',
    lastActiveAt: '2026-10-02',
  },
  {
    id: 'usr-carmen-ortiz',
    username: 'carmen-ortiz',
    displayName: 'Carmen Ortiz',
    headline: 'Estudiante de estadística',
    roles: ['talent'],
    status: 'active',
    createdAt: '2026-08-14',
    lastActiveAt: '2026-11-20',
  },
  {
    id: 'usr-javier-mena',
    username: 'javier-mena',
    displayName: 'Javier Mena',
    headline: 'Ingeniero de software junior',
    roles: ['talent'],
    status: 'active',
    createdAt: '2026-09-30',
    lastActiveAt: '2026-11-18',
  },
];

/* Moderación de retos y oportunidades por id de registro. Sin entrada = aprobado. */
export const contentModeration: Record<string, ModerationStatus> = {
  'chl-datalia-consultas': 'in-review',
  'chl-sunbeam-autoconsumo': 'hidden',
  'opp-trazo-rutas': 'in-review',
  'opp-sunbeam-operaciones': 'hidden',
};

/* Denuncias de la comunidad. `replyId` vacío = la conversación entera. */
export type CommunityReportRecord = {
  id: string;
  topicSlug: string;
  replyId?: string;
  reason: ReportReason;
  reportedAt: string;
  status: ReportStatus;
};

export const communityReportRecords: CommunityReportRecord[] = [
  { id: 'den-1', topicSlug: 'metrovia-datos-para-hora-punta', reason: 'spam', reportedAt: '2026-11-25', status: 'open' },
  { id: 'den-2', topicSlug: 'datalia-limpieza-de-datos', replyId: 'rep-datalia-2', reason: 'off-topic', reportedAt: '2026-11-24', status: 'open' },
  { id: 'den-3', topicSlug: 'metrovia-datos-para-hora-punta', replyId: 'rep-metrovia-1', reason: 'offensive', reportedAt: '2026-11-21', status: 'hidden' },
  { id: 'den-4', topicSlug: 'estudiar-y-trabajar-a-la-vez', reason: 'other', reportedAt: '2026-11-19', status: 'kept' },
  { id: 'den-5', topicSlug: 'cargo-norte-rutas-y-costes', replyId: 'rep-cargo-1', reason: 'spam', reportedAt: '2026-11-18', status: 'open' },
];

/* Reclamaciones de ficha: un representante pide gestionar una empresa. */
export type ClaimRecord = {
  id: string;
  companyId: string;
  requester: string;
  requesterRole: string;
  evidence: string[];
  submittedAt: string;
  status: ClaimStatus;
  decisionReason?: string;
};

export const claimRecords: ClaimRecord[] = [
  {
    id: 'clm-orbital-1',
    companyId: 'cmp-orbital',
    requester: 'Elena Vidal',
    requesterRole: 'Responsable de talento',
    evidence: ['Correo del dominio de la empresa', 'Cargo confirmado por su equipo de comunicación'],
    submittedAt: '2026-11-23',
    status: 'pending',
  },
  {
    id: 'clm-kairos-1',
    companyId: 'cmp-kairos',
    requester: 'Jorge Prieto',
    requesterRole: 'Director de innovación',
    evidence: ['Correo del dominio de la empresa'],
    submittedAt: '2026-11-18',
    status: 'pending',
  },
  {
    id: 'clm-vialink-1',
    companyId: 'cmp-vialink',
    requester: 'Ramón Diez',
    requesterRole: 'Socio fundador',
    evidence: ['Correo del dominio de la empresa', 'Escritura de constitución'],
    submittedAt: '2026-11-05',
    status: 'approved',
  },
  {
    id: 'clm-nexora-1',
    companyId: 'cmp-nexora',
    requester: 'Sara Lorente',
    requesterRole: 'Marketing',
    evidence: ['Correo personal'],
    submittedAt: '2026-11-10',
    status: 'rejected',
    decisionReason: 'La solicitud no incluye ninguna prueba de vínculo con la empresa.',
  },
];

/* Cifras agregadas de ejemplo. Los totales de altas, candidaturas y propuestas salen de aquí. */
export const reportFigures = {
  period: 'Últimos seis meses',
  monthly: [
    { month: '2026-06', signups: 118, applications: 42, proposals: 19 },
    { month: '2026-07', signups: 134, applications: 51, proposals: 23 },
    { month: '2026-08', signups: 161, applications: 58, proposals: 27 },
    { month: '2026-09', signups: 149, applications: 63, proposals: 31 },
    { month: '2026-10', signups: 172, applications: 70, proposals: 34 },
    { month: '2026-11', signups: 196, applications: 84, proposals: 41 },
  ],
  byCategory: [
    { label: 'Datos e IA', value: 412 },
    { label: 'Movilidad', value: 287 },
    { label: 'Energía', value: 154 },
    { label: 'Logística', value: 121 },
    { label: 'Salud', value: 88 },
  ],
};

/* Historial privado de una ficha, por id de empresa. Sin entrada = sin cambios registrados. */
export type AuditRecord = {
  id: string;
  companyId: string;
  at: string;
  actor: string;
  action: AuditAction;
  changes: { field: string; before: string; after: string }[];
};

export const auditRecords: AuditRecord[] = [
  {
    id: 'aud-metrovia-3',
    companyId: 'cmp-metrovia',
    at: '2026-11-24 09:12',
    actor: 'Representante de Metrovía',
    action: 'sent-to-review',
    changes: [{ field: 'Resumen', before: 'Operador de transporte urbano', after: 'Operador de transporte urbano e interurbano' }],
  },
  {
    id: 'aud-metrovia-2',
    companyId: 'cmp-metrovia',
    at: '2026-11-22 17:40',
    actor: 'Representante de Metrovía',
    action: 'edited',
    changes: [
      { field: 'Vacantes destacadas', before: '2 vacantes', after: '3 vacantes' },
      { field: 'Tamaño', before: '240 personas', after: '260 personas' },
    ],
  },
  {
    id: 'aud-metrovia-1',
    companyId: 'cmp-metrovia',
    at: '2026-10-03 11:05',
    actor: 'Equipo CLH',
    action: 'approved',
    changes: [{ field: 'Estado', before: 'En revisión', after: 'Publicada' }],
  },
  {
    id: 'aud-datalia-2',
    companyId: 'cmp-datalia',
    at: '2026-11-20 10:18',
    actor: 'Equipo CLH',
    action: 'changes-requested',
    changes: [{ field: 'Programas', before: 'Mentoría de 3 meses', after: 'Pendiente de aclarar el plazo de inscripción' }],
  },
  {
    id: 'aud-datalia-1',
    companyId: 'cmp-datalia',
    at: '2026-11-12 08:55',
    actor: 'Equipo CLH',
    action: 'edited',
    changes: [{ field: 'Resumen', before: 'Consultora de datos', after: 'Consultora de datos e inteligencia artificial' }],
  },
  {
    id: 'aud-nexora-1',
    companyId: 'cmp-nexora',
    at: '2026-07-15 16:30',
    actor: 'Equipo CLH',
    action: 'created',
    changes: [{ field: 'Ficha', before: '—', after: 'Creada en borrador' }],
  },
];
