'use server';

import type { CompanyModuleVM } from '@/lib/models/company';
import { type ModuleError, moduleErrors } from '@/lib/models/editorial';
import { hasRole, requireSession } from '@/lib/session';
import {
  approveReview,
  requestReviewChanges,
  saveCompanyDraft,
  sendCompanyToReview,
} from '@/lib/services/editorial';

/* Escrituras del backoffice (F-03, F-04). Solo Admin CLH: el rol se comprueba aquí, no solo en el layout (BE-003).
   Todas devuelven una simulación (DEC-006). Las reglas de contenido se repiten en servidor porque es la frontera. */

async function requireAdmin() {
  const session = await requireSession();
  if (!hasRole(session, 'admin')) throw new Error('forbidden');
}

export async function saveDraft(companyId: string, modules: CompanyModuleVM[]) {
  await requireAdmin();
  const errors: ModuleError[] = moduleErrors(modules);
  if (errors.length > 0) throw new Error('invalid-modules');
  return saveCompanyDraft(companyId, modules);
}

export async function sendToReview(companyId: string) {
  await requireAdmin();
  return sendCompanyToReview(companyId);
}

export async function approveAndPublish(reviewId: string) {
  await requireAdmin();
  return approveReview(reviewId);
}

export async function requestChanges(reviewId: string, comment: string) {
  await requireAdmin();
  if (!comment.trim()) throw new Error('comment-required');
  return requestReviewChanges(reviewId, comment.trim());
}
