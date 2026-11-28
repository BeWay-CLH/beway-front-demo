'use server';

import type { ProposalDraft } from '@/lib/models/challenge';
import { requireSession } from '@/lib/session';
import { joinChallenge, saveProposal, startMiniproject, submitProposal } from '@/lib/services/challenges';

/* Escrituras de challenges y miniproyectos. Pasan por el servicio y siempre devuelven una simulación en la demo. */

export async function joinChallengeAction(slug: string) {
  const session = await requireSession();
  return joinChallenge(session.userId, slug);
}

export async function saveProposalAction(slug: string, draft: ProposalDraft) {
  const session = await requireSession();
  return saveProposal(session.userId, slug, draft);
}

export async function submitProposalAction(slug: string, draft: ProposalDraft) {
  const session = await requireSession();
  return submitProposal(session.userId, slug, draft);
}

export async function startMiniprojectAction(slug: string) {
  const session = await requireSession();
  return startMiniproject(session.userId, slug);
}
