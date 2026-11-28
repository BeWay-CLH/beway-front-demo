import { challengeRecords } from '@/data/fixtures/challenges';
import type { Simulated } from '@/lib/models/common';
import type { CompanyRefVM } from '@/lib/models/company';
import type {
  ChallengeDetailVM,
  ChallengeFilter,
  ChallengeParticipation,
  ChallengeRecord,
  ChallengeVM,
  ProposalDraft,
} from '@/lib/models/challenge';
import { getCompaniesByInterests, getCompanyRefs, getFollowedCompanies } from './companies';
import { getProfileForm } from './profiles';

/* Única puerta a los datos de challenges y miniproyectos. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4).
   Una empresa que no está publicada no deja salir sus challenges (como en encuestas). */

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/* Abiertos primero, luego próximos y al final los cerrados. El orden del fixture se mantiene dentro de cada grupo. */
const ORDER = { open: 0, soon: 1, closed: 2 } as const;
const byStatus = (a: ChallengeVM, b: ChallengeVM) => ORDER[a.status] - ORDER[b.status];

function toVM(r: ChallengeRecord, company: CompanyRefVM, userId?: string): ChallengeVM {
  const participation: ChallengeParticipation = (userId && r.participationByUser?.[userId]) || 'none';
  return {
    id: r.id,
    slug: r.slug,
    kind: r.kind,
    title: r.title,
    summary: r.summary,
    company,
    sector: company.category,
    status: r.status,
    format: r.format,
    deadline: r.deadline,
    participation,
  };
}

/* Catálogo (BE-030). Filtra por texto, empresa, tipo y estado en servidor. */
export async function getChallenges(filter: ChallengeFilter = {}): Promise<ChallengeVM[]> {
  const refs = await getCompanyRefs();
  const term = normalize(filter.q?.trim() ?? '');
  return challengeRecords
    .flatMap((r) => {
      const company = refs[r.companyId];
      if (!company) return [];
      if (filter.companySlug && company.slug !== filter.companySlug) return [];
      if (filter.kind && r.kind !== filter.kind) return [];
      if (filter.status && r.status !== filter.status) return [];
      if (term && !normalize(`${r.title} ${r.summary} ${company.name}`).includes(term)) return [];
      return [toVM(r, company, filter.userId)];
    })
    .sort(byStatus);
}

/* Detalle (BE-030). `null` = no existe o su empresa no está publicada → notFound(). */
export async function getChallengeBySlug(slug: string, userId?: string): Promise<ChallengeDetailVM | null> {
  const r = challengeRecords.find((c) => c.slug === slug);
  if (!r) return null;
  const company = (await getCompanyRefs())[r.companyId];
  if (!company) return null;
  return {
    ...toVM(r, company, userId),
    startingPoint: r.startingPoint,
    deliverables: r.deliverables,
    review: r.review,
  };
}

/* Challenges (no miniproyectos) de una empresa, para su ficha. */
export async function getChallengesByCompany(companySlug: string, userId?: string): Promise<ChallengeVM[]> {
  return getChallenges({ companySlug, kind: 'challenge', userId });
}

/* Recomendados para quien mira: challenges abiertos o próximos de empresas que sigue o cuyo sector le interesa, que aún no ha
   enviado. Sin puntuación. */
export async function getRecommendedChallenges(userId: string, limit = 3): Promise<ChallengeVM[]> {
  const [form, followed, refs] = await Promise.all([getProfileForm(userId), getFollowedCompanies(userId), getCompanyRefs()]);
  const interested = await getCompaniesByInterests(form?.interests ?? []);
  const companyIds = new Set([...followed, ...interested].map((c) => c.id));
  return challengeRecords
    .filter((r) => r.kind === 'challenge' && r.status !== 'closed' && companyIds.has(r.companyId) && refs[r.companyId])
    .map((r) => toVM(r, refs[r.companyId], userId))
    .filter((c) => c.participation !== 'submitted')
    .sort(byStatus)
    .slice(0, limit);
}

/* Propuesta ya escrita por la persona en este challenge (BE-032). `null` = sin propuesta o empresa no publicada. */
export async function getProposal(userId: string, slug: string): Promise<ProposalDraft | null> {
  const r = challengeRecords.find((c) => c.slug === slug);
  if (!r || !(await getCompanyRefs())[r.companyId]) return null;
  return r.proposalByUser?.[userId] ?? null;
}

/* Escrituras simuladas: no guardan nada en servidor. El estado de la sesión del navegador lo gestiona el cliente. */
export async function joinChallenge(_userId: string, _slug: string): Promise<Simulated> {
  return { simulated: true };
}

export async function saveProposal(_userId: string, _slug: string, _draft: ProposalDraft): Promise<Simulated> {
  return { simulated: true };
}

export async function submitProposal(_userId: string, _slug: string, _draft: ProposalDraft): Promise<Simulated> {
  return { simulated: true };
}

export async function startMiniproject(_userId: string, _slug: string): Promise<Simulated> {
  return { simulated: true };
}
