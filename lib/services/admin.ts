import { companyRecords } from '@/data/fixtures/companies';
import {
  adminUserRecords,
  auditRecords,
  claimRecords,
  communityReportRecords,
  contentModeration,
  reportFigures,
} from '@/data/fixtures/admin';
import type { Simulated } from '@/lib/models/common';
import type {
  AdminContentVM,
  AdminReportsVM,
  AdminUserFilter,
  AdminUserStatus,
  AdminUserVM,
  ClaimStatus,
  ClaimVM,
  CommunityReportVM,
  CompanyAuditVM,
  ContentFilter,
  ContentKind,
  ListVM,
  ModerationStatus,
  ReportStatus,
} from '@/lib/models/admin';
import type { Role } from '@/lib/models/session';
import { getChallenges } from './challenges';
import { getCommunityThread } from './community';
import { getOpportunities } from './opportunities';

/* Única puerta al backoffice de Admin CLH (bloque G). Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4).
   Retos, oportunidades y comunidad se leen con sus servicios (solo lectura); la moderación es de este bloque. */

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const MODERATION_KEYS = ['approved', 'in-review', 'hidden'] as const;
const USER_KEYS = ['active', 'suspended'] as const;
const REPORT_KEYS = ['open', 'hidden', 'kept'] as const;
const CLAIM_KEYS = ['pending', 'approved', 'rejected'] as const;

/* Cuenta por estado con la búsqueda ya aplicada y filtra por estado si lo hay. */
function listOf<T, S extends string>(all: T[], statusOf: (row: T) => S, keys: readonly S[], status?: S): ListVM<T, S> {
  const counts = { all: all.length } as Record<S | 'all', number>;
  for (const key of keys) counts[key] = all.filter((row) => statusOf(row) === key).length;
  return { items: status ? all.filter((row) => statusOf(row) === status) : all, counts };
}

/* Usuarios (BE-063): búsqueda por nombre o usuario, filtro por estado. Nunca devuelve correo ni contacto. */
export async function getAdminUsers(filter: AdminUserFilter = {}): Promise<ListVM<AdminUserVM, AdminUserStatus>> {
  const term = normalize(filter.q?.trim() ?? '');
  const all = adminUserRecords.filter(
    (u) => !term || normalize(`${u.displayName} ${u.username}`).includes(term),
  );
  return listOf(all, (u) => u.status, USER_KEYS, filter.status);
}

/* Detalle de una cuenta por id. `null` = no existe → notFound(). */
export async function getAdminUser(id: string): Promise<AdminUserVM | null> {
  return adminUserRecords.find((u) => u.id === id) ?? null;
}

/* Moderación: el tono de publicación sale de la convocatoria; el de moderación, del fixture (sin entrada = aprobado). */
export async function getAdminChallenges(filter: ContentFilter = {}): Promise<ListVM<AdminContentVM, ModerationStatus>> {
  const rows = (await getChallenges({ kind: 'challenge', q: filter.q })).map(
    (c): AdminContentVM => ({
      id: c.id,
      kind: 'challenge',
      title: c.title,
      companyName: c.company.name,
      publication: c.status,
      moderation: contentModeration[c.id] ?? 'approved',
      deadline: c.deadline,
    }),
  );
  return listOf(rows, (r) => r.moderation, MODERATION_KEYS, filter.status);
}

export async function getAdminOpportunities(filter: ContentFilter = {}): Promise<ListVM<AdminContentVM, ModerationStatus>> {
  const today = new Date().toISOString().slice(0, 10);
  const rows = (await getOpportunities({ q: filter.q })).map(
    (o): AdminContentVM => ({
      id: o.id,
      kind: 'opportunity',
      title: o.title,
      companyName: o.company.name,
      publication: o.closesAt >= today ? 'open' : 'closed',
      moderation: contentModeration[o.id] ?? 'approved',
      deadline: o.closesAt,
    }),
  );
  return listOf(rows, (r) => r.moderation, MODERATION_KEYS, filter.status);
}

/* Denuncias (BE-065). Una denuncia de algo que ya no existe (conversación o respuesta, o empresa no publicada) no sale. */
export async function getCommunityReports(filter: { status?: ReportStatus } = {}): Promise<ListVM<CommunityReportVM, ReportStatus>> {
  const slugs = [...new Set(communityReportRecords.map((r) => r.topicSlug))];
  const threads = new Map(await Promise.all(slugs.map(async (slug) => [slug, await getCommunityThread(slug)] as const)));
  const rows = communityReportRecords.flatMap((r): CommunityReportVM[] => {
    const thread = threads.get(r.topicSlug);
    if (!thread) return [];
    const reply = r.replyId ? thread.replies.find((x) => x.id === r.replyId) : undefined;
    if (r.replyId && !reply) return [];
    return [
      {
        id: r.id,
        reason: r.reason,
        reportedAt: r.reportedAt,
        status: r.status,
        kind: reply ? 'reply' : 'topic',
        topicTitle: thread.title,
        topicSlug: thread.slug,
        targetAuthor: reply ? reply.author : thread.author,
        targetText: reply ? reply.body : thread.body,
      },
    ];
  });
  return listOf(rows, (r) => r.status, REPORT_KEYS, filter.status);
}

/* Reclamaciones de ficha (BE-066). Una empresa que no existe no sale. */
export async function getClaims(filter: { status?: ClaimStatus } = {}): Promise<ListVM<ClaimVM, ClaimStatus>> {
  const rows = claimRecords.flatMap((r): ClaimVM[] => {
    const company = companyRecords.find((c) => c.id === r.companyId);
    if (!company) return [];
    return [
      {
        id: r.id,
        companyId: company.id,
        companyName: company.name,
        requester: r.requester,
        requesterRole: r.requesterRole,
        evidence: r.evidence,
        submittedAt: r.submittedAt,
        status: r.status,
        decisionReason: r.decisionReason,
      },
    ];
  });
  return listOf(rows, (r) => r.status, CLAIM_KEYS, filter.status);
}

/* Reportes agregados (BE-067). Los totales de la tarjeta salen de los mismos datos de ejemplo. */
export async function getAdminReports(): Promise<AdminReportsVM> {
  const { monthly, byCategory, period } = reportFigures;
  const sum = (key: 'signups' | 'applications' | 'proposals') => monthly.reduce((total, m) => total + m[key], 0);
  return {
    period,
    kpis: [
      { icon: 'user-round', value: sum('signups'), label: 'Altas nuevas' },
      { icon: 'briefcase', value: sum('applications'), label: 'Candidaturas enviadas' },
      { icon: 'lightbulb', value: sum('proposals'), label: 'Propuestas de reto' },
      { icon: 'flag', value: communityReportRecords.filter((r) => r.status === 'open').length, label: 'Denuncias pendientes' },
      { icon: 'scale', value: claimRecords.filter((r) => r.status === 'pending').length, label: 'Reclamaciones pendientes' },
    ],
    monthly,
    byCategory,
  };
}

/* Auditoría privada de una ficha (BE-067). `null` = la empresa no existe → notFound(). Sin cambios = lista vacía. */
export async function getCompanyAudit(id: string): Promise<CompanyAuditVM | null> {
  const company = companyRecords.find((c) => c.id === id);
  if (!company) return null;
  return {
    company: { id: company.id, name: company.name, slug: company.slug },
    entries: auditRecords.filter((a) => a.companyId === id).sort((a, b) => b.at.localeCompare(a.at)),
  };
}

/* Escrituras simuladas: no cambian ningún dato (DEC-006). Los contratos ya son los definitivos. */
export async function setUserSuspended(_userId: string, _suspended: boolean): Promise<Simulated> {
  return { simulated: true };
}

export async function setUserRoles(_userId: string, _roles: Role[]): Promise<Simulated> {
  return { simulated: true };
}

export async function setContentModeration(_kind: ContentKind, _id: string, _status: Exclude<ModerationStatus, 'in-review'>): Promise<Simulated> {
  return { simulated: true };
}

export async function setReportDecision(_reportId: string, _decision: 'hide' | 'keep'): Promise<Simulated> {
  return { simulated: true };
}

export async function setClaimDecision(_claimId: string, _decision: 'approve' | 'reject', _reason: string): Promise<Simulated> {
  return { simulated: true };
}
