import { parseStored, readStored, useStored, writeStored } from '@/components/demo-store';
import { joinChallengeAction, startMiniprojectAction } from '@/lib/actions/challenges';
import type { ChallengeParticipation, ChallengeVM, ProposalDraft } from '@/lib/models/challenge';

/* Estado simulado de challenges y miniproyectos en esta sesión (fichas 17-20). Unirse, empezar, el borrador y el envío viven en
   sessionStorage, por cuenta: nada llega a un servidor. Al cerrar la pestaña vuelven a lo que dice el fixture. */

type Started = Exclude<ChallengeParticipation, 'none'>;
export type ParticipationOverrides = Record<string, Started>;

export const participationKey = (userId: string) => `beway-demo-challenges:${userId}`;
export const proposalKey = (userId: string, slug: string) => `beway-demo-proposal:${userId}:${slug}`;

/* Participaciones simuladas de esta sesión, por slug. */
export function useParticipationOverrides(userId?: string): ParticipationOverrides {
  return useStored<ParticipationOverrides>(userId ? participationKey(userId) : undefined) ?? {};
}

/* Lo que ve la persona: la simulación de esta sesión manda sobre lo que trae el servidor. */
export const effectiveParticipation = (
  serverState: ChallengeParticipation,
  overrides: ParticipationOverrides,
  slug: string,
): ChallengeParticipation => overrides[slug] ?? serverState;

/* Unirse o empezar crea una participación en borrador, una sola vez: nunca baja un envío a borrador.
   `current` es lo que ya ve la persona (servidor + sesión). */
export function setParticipation(userId: string, slug: string, state: Started, current: ChallengeParticipation) {
  if (state === 'draft' && current !== 'none') return;
  const stored = parseStored<ParticipationOverrides>(readStored(participationKey(userId))) ?? {};
  writeStored(participationKey(userId), { ...stored, [slug]: state });
}

/* Unirse o empezar: la acción simulada y, después, la participación en borrador de esta sesión. */
export async function joinNow(userId: string, challenge: Pick<ChallengeVM, 'slug' | 'kind'>, current: ChallengeParticipation) {
  if (challenge.kind === 'miniproject') await startMiniprojectAction(challenge.slug);
  else await joinChallengeAction(challenge.slug);
  setParticipation(userId, challenge.slug, 'draft', current);
}

/* Borrador de la propuesta: lo lee el formulario al montarse y lo escribe con cada cambio. */
export const writeProposal = (userId: string, slug: string, draft: ProposalDraft) =>
  writeStored(proposalKey(userId, slug), draft);
