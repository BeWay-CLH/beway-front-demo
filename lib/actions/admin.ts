'use server';

import type { ContentKind, ModerationStatus } from '@/lib/models/admin';
import type { Role } from '@/lib/models/session';
import { hasRole, requireSession } from '@/lib/session';
import {
  setClaimDecision,
  setContentModeration,
  setReportDecision,
  setUserRoles,
  setUserSuspended,
} from '@/lib/services/admin';

/* Escrituras del backoffice de Admin CLH (bloque G). Solo Admin CLH: el rol se comprueba aquí, no solo en el layout (BE-003).
   Todas devuelven una simulación (DEC-006). Nadie se suspende ni se quita el rol de admin a sí mismo (DEC-074). */

async function requireAdmin() {
  const session = await requireSession();
  if (!hasRole(session, 'admin')) throw new Error('forbidden');
  return session;
}

export async function suspendUser(userId: string, suspended: boolean) {
  const session = await requireAdmin();
  if (session.userId === userId) throw new Error('self-action');
  return setUserSuspended(userId, suspended);
}

/* Los roles que el backoffice ofrece: Talent solo, o Talent y Admin CLH. */
export async function changeUserRoles(userId: string, roles: Role[]) {
  const session = await requireAdmin();
  if (!roles.includes('talent') || roles.some((r) => r !== 'talent' && r !== 'admin')) throw new Error('invalid-roles');
  if (session.userId === userId && !roles.includes('admin')) throw new Error('self-action');
  return setUserRoles(userId, roles);
}

export async function moderateContent(kind: ContentKind, id: string, status: Exclude<ModerationStatus, 'in-review'>) {
  await requireAdmin();
  return setContentModeration(kind, id, status);
}

export async function decideReport(reportId: string, decision: 'hide' | 'keep') {
  await requireAdmin();
  return setReportDecision(reportId, decision);
}

/* Rechazar exige motivo; aprobar no. */
export async function decideClaim(claimId: string, decision: 'approve' | 'reject', reason = '') {
  await requireAdmin();
  if (decision === 'reject' && !reason.trim()) throw new Error('reason-required');
  return setClaimDecision(claimId, decision, reason.trim());
}
