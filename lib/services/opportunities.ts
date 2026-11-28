import { opportunityRecords } from '@/data/fixtures/opportunities';
import type { Simulated } from '@/lib/models/common';
import type { CompanyRefVM } from '@/lib/models/company';
import type {
  ApplicationInputVM,
  OpportunityCardVM,
  OpportunityDetailVM,
  OpportunityFilter,
  OpportunityRecord,
} from '@/lib/models/opportunity';
import { getCompanyRefs, getFollowedCompanies } from './companies';
import { getProfileForm } from './profiles';

/* Única puerta a los datos de oportunidades. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4).
   Una oportunidad cuya empresa no está publicada es como si no existiera (igual que las encuestas). Ninguna lleva enlace
   externo de candidatura. */

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

type Joined = { record: OpportunityRecord; company: CompanyRefVM };

/* Oportunidades con su empresa, solo de empresas publicadas. */
async function joined(): Promise<Joined[]> {
  const refs = await getCompanyRefs();
  return opportunityRecords.flatMap((record) => {
    const company = refs[record.companyId];
    return company ? [{ record, company }] : [];
  });
}

const toCard = ({ record: r, company }: Joined): OpportunityCardVM => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  summary: r.summary,
  modality: r.modality,
  type: r.type,
  location: r.location,
  closesAt: r.closesAt,
  company,
});

const byClosing = (a: Joined, b: Joined) => a.record.closesAt.localeCompare(b.record.closesAt);

/* Catálogo (BE-035): texto en título, resumen, lugar o empresa; empresa, modalidad y tipo. Orden: quien cierra antes. */
export async function getOpportunities(filter: OpportunityFilter = {}): Promise<OpportunityCardVM[]> {
  const term = normalize(filter.q?.trim() ?? '');
  return (await joined())
    .filter(
      ({ record: r, company }) =>
        (!filter.companySlug || company.slug === filter.companySlug) &&
        (!filter.modality || r.modality === filter.modality) &&
        (!filter.type || r.type === filter.type) &&
        (!term || [r.title, r.summary, r.location, company.name].some((t) => normalize(t).includes(term))),
    )
    .sort(byClosing)
    .map(toCard);
}

/* Detalle (BE-036). `null` = no existe o su empresa no está publicada → notFound(). */
export async function getOpportunityBySlug(slug: string): Promise<OpportunityDetailVM | null> {
  const hit = (await joined()).find(({ record }) => record.slug === slug);
  if (!hit) return null;
  const { role, lookingFor, process } = hit.record;
  return { ...toCard(hit), role, lookingFor, process };
}

/* Oportunidades de una empresa, para enlazar desde su ficha (BE-035). */
export async function getOpportunitiesByCompany(companySlug: string): Promise<OpportunityCardVM[]> {
  return getOpportunities({ companySlug });
}

/* Recomendadas (BE-037): de las empresas que sigue la persona o de categorías de sus intereses. Sin puntuación:
   coincide o no, y salen en orden de cierre (DEC-054). */
export async function getRecommendedOpportunities(userId: string, limit = 4): Promise<OpportunityCardVM[]> {
  const [form, followed, all] = await Promise.all([getProfileForm(userId), getFollowedCompanies(userId), getOpportunities()]);
  const followedIds = new Set(followed.map((c) => c.id));
  const interests = new Set((form?.interests ?? []).map(normalize));
  return all.filter((o) => followedIds.has(o.company.id) || interests.has(normalize(o.company.category))).slice(0, limit);
}

/* Envío simulado (BE-039): no llega a ninguna empresa ni guarda nada (DEC-006). El contrato ya es el definitivo. */
export async function submitApplication(_userId: string, _slug: string, _input: ApplicationInputVM): Promise<Simulated> {
  return { simulated: true };
}
