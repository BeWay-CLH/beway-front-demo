import { ambassadorRecords, analyticsRecords, applicationRecords, proposalRecords } from '@/data/fixtures/company-portal';
import { followsByUser } from '@/data/fixtures/follows';
import { profileRecords } from '@/data/fixtures/profiles';
import type { ChallengeVM } from '@/lib/models/challenge';
import type { CourseAdminDetailVM, CourseAdminPageVM, CoursePublisherVM } from '@/lib/models/course-admin';
import type { OpportunityCardVM } from '@/lib/models/opportunity';
import type { PublisherVM, SurveyAdminDetailVM, SurveyAdminPageVM } from '@/lib/models/survey-admin';
import {
  type AmbassadorVM,
  type AnalyticsVM,
  type ApplicationsVM,
  type PortalCompanyVM,
  type PortalSummaryVM,
  type ProposalVM,
  type TalentVM,
} from '@/lib/models/company-portal';
import { getChallenges } from './challenges';
import { getAdminCourse, getAdminCourses } from './course-admin';
import { getEditorCompany } from './editorial';
import { getOpportunities } from './opportunities';
import { getAdminSurvey, getAdminSurveys } from './survey-admin';

/* Única puerta al Company Portal (BE-068..BE-073). Todas las funciones reciben el id de la empresa de la sesión y solo
   devuelven lo suyo: el backend lo comprobará por token (BE-003). Hoy lee fixtures; con la API cambia el cuerpo, no la firma. */

export async function getPortalCompany(companyId: string): Promise<PortalCompanyVM | null> {
  const c = await getEditorCompany(companyId);
  return c ? { id: c.id, slug: c.slug, name: c.name, category: c.category, status: c.status } : null;
}

export async function getPortalPublisher(companyId: string): Promise<PublisherVM | null> {
  const c = await getEditorCompany(companyId);
  return c ? { id: c.id, slug: c.slug, name: c.name } : null;
}

/* Encuestas (BE-068). Una encuesta de otra empresa es como si no existiera. */
export async function getPortalSurveys(companyId: string): Promise<SurveyAdminPageVM> {
  return getAdminSurveys({ company: companyId });
}

export async function getPortalSurvey(companyId: string, id: string): Promise<SurveyAdminDetailVM | null> {
  const s = await getAdminSurvey(id);
  return s && s.publisherId === companyId ? s : null;
}

/* Cursos (BE-069). */
export async function getPortalCourses(companyId: string): Promise<CourseAdminPageVM> {
  const c = await getPortalCompany(companyId);
  return c ? getAdminCourses({ company: c.slug }) : { items: [], counts: { all: 0, draft: 0, published: 0, closed: 0 } };
}

export async function getPortalCourse(companyId: string, id: string): Promise<CourseAdminDetailVM | null> {
  const [course, c] = await Promise.all([getAdminCourse(id), getPortalCompany(companyId)]);
  return course && c && course.companySlug === c.slug ? course : null;
}

export async function getPortalCoursePublisher(companyId: string): Promise<CoursePublisherVM | null> {
  const c = await getPortalCompany(companyId);
  return c ? { slug: c.slug, name: c.name } : null;
}

/* Challenges y propuestas recibidas (BE-071). */
export async function getPortalChallenges(companyId: string): Promise<{ items: ChallengeVM[]; proposals: ProposalVM[] }> {
  const c = await getPortalCompany(companyId);
  if (!c) return { items: [], proposals: [] };
  const items = await getChallenges({ companySlug: c.slug });
  const titles = new Map(items.map((i) => [i.id, i.title]));
  const proposals = proposalRecords
    .filter((p) => p.companyId === companyId && titles.has(p.challengeId))
    .map((p): ProposalVM => ({ ...p, challengeTitle: titles.get(p.challengeId) ?? '' }))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  return { items, proposals };
}

/* Oportunidades y candidaturas (BE-070). Solo se enseñan las de personas que consintieron; del resto, el número. */
export async function getPortalOpportunities(companyId: string): Promise<{ items: OpportunityCardVM[]; applications: ApplicationsVM }> {
  const c = await getPortalCompany(companyId);
  if (!c) return { items: [], applications: { items: [], hiddenWithoutConsent: 0 } };
  const items = await getOpportunities({ companySlug: c.slug });
  const titles = new Map(items.map((i) => [i.id, i.title]));
  const mine = applicationRecords.filter((a) => a.companyId === companyId && titles.has(a.opportunityId));
  return {
    items,
    applications: {
      items: mine
        .filter((a) => a.consent)
        .map((a) => ({
          id: a.id,
          opportunityId: a.opportunityId,
          opportunityTitle: titles.get(a.opportunityId) ?? '',
          applicantName: a.applicantName,
          headline: a.headline,
          username: a.username,
          appliedAt: a.appliedAt,
          stage: a.stage,
        }))
        .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt)),
      hiddenWithoutConsent: mine.filter((a) => !a.consent).length,
    },
  };
}

/* Talento (BE-072): solo perfiles públicos que siguen a la empresa. Un perfil privado nunca sale. */
export async function getPortalTalent(companyId: string): Promise<TalentVM[]> {
  return profileRecords
    .filter((p) => p.visibility === 'public' && followsByUser[p.userId]?.includes(companyId))
    .map((p) => ({
      userId: p.userId,
      username: p.username,
      displayName: p.displayName,
      headline: p.headline ?? 'Sin titular',
      location: p.location ?? '—',
      skills: p.skills,
    }));
}

export async function countFollowers(companyId: string): Promise<number> {
  return Object.values(followsByUser).filter((ids) => ids.includes(companyId)).length;
}

export async function getPortalAmbassadors(companyId: string): Promise<AmbassadorVM[]> {
  return ambassadorRecords.filter((a) => a.companyId === companyId).map(({ companyId: _c, ...a }) => a);
}

export async function getPortalAnalytics(companyId: string): Promise<AnalyticsVM | null> {
  return analyticsRecords[companyId] ?? null;
}

export async function getPortalSummary(companyId: string): Promise<PortalSummaryVM | null> {
  const company = await getPortalCompany(companyId);
  if (!company) return null;
  const [surveys, courses, ch, op, followers] = await Promise.all([
    getPortalSurveys(companyId),
    getPortalCourses(companyId),
    getPortalChallenges(companyId),
    getPortalOpportunities(companyId),
    countFollowers(companyId),
  ]);
  return {
    company,
    counts: {
      surveys: surveys.counts.all,
      surveysPublished: surveys.counts.published,
      courses: courses.counts.all,
      coursesPublished: courses.counts.published,
      challenges: ch.items.length,
      proposalsNew: ch.proposals.filter((p) => p.status === 'new').length,
      opportunities: op.items.length,
      applicationsNew: op.applications.items.filter((a) => a.stage === 'new').length,
      followers,
    },
  };
}
