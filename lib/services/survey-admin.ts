import { draftSurveyRecords } from '@/data/fixtures/survey-admin';
import { surveyRecords } from '@/data/fixtures/surveys';
import type { Simulated } from '@/lib/models/common';
import type { SurveyRecord } from '@/lib/models/survey';
import {
  type PublisherVM,
  type SurveyAdminDetailVM,
  type SurveyAdminFilter,
  type SurveyAdminPageVM,
  type SurveyAdminRowVM,
  type SurveyAdminStatus,
} from '@/lib/models/survey-admin';
import { getAdminCompanies } from './editorial';

/* Única puerta al backoffice de encuestas (BE-018). Lee las publicadas de data/fixtures/surveys.ts sin modificarlas y añade
   los borradores. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4). */

const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/* Empresas que pueden publicar encuestas (DEC-016): todas las de la base, también las que están en borrador. */
export async function getPublishers(): Promise<PublisherVM[]> {
  const { items } = await getAdminCompanies();
  return items.map((c) => ({ id: c.id, slug: c.slug, name: c.name }));
}

/* Una encuesta del fixture público se ve en el backoffice como publicada, o cerrada si ya cerró. */
const statusOf = (r: SurveyRecord): SurveyAdminStatus => (r.status === 'closed' ? 'closed' : 'published');

/* Respuestas de ejemplo: quien la ha enviado en el fixture (participación completada). */
const responsesOf = (r: SurveyRecord) => Object.values(r.participationByUser).filter((p) => p === 'completed').length;

function allSurveys(): SurveyAdminDetailVM[] {
  const published = surveyRecords.map(
    (r): SurveyAdminDetailVM => ({
      id: r.id,
      title: r.title,
      summary: r.summary,
      intro: r.intro,
      privacyNote: r.privacyNote,
      estimatedMinutes: r.estimatedMinutes,
      publisherId: r.publisherId,
      status: statusOf(r),
      opensAt: r.opensAt,
      closesAt: r.closesAt,
      consent: r.consent,
      audience: { follows: true, interested: true },
      responses: responsesOf(r),
      sections: r.sections,
    }),
  );
  return [...draftSurveyRecords, ...published];
}

/* Listado (F-05): búsqueda por título o empresa, empresa y estado. Los contadores ignoran el estado. */
export async function getAdminSurveys({ q = '', status, company }: SurveyAdminFilter = {}): Promise<SurveyAdminPageVM> {
  const publishers = await getPublishers();
  const term = fold(q.trim());
  const rows = allSurveys().flatMap((s): SurveyAdminRowVM[] => {
    const p = publishers.find((x) => x.id === s.publisherId);
    if (!p) return [];
    return [{ id: s.id, title: s.title, publisher: { id: p.id, name: p.name }, status: s.status, opensAt: s.opensAt, closesAt: s.closesAt, responses: s.responses }];
  });
  const shown = rows.filter(
    (r) => (!company || r.publisher.id === company) && (!term || fold(`${r.title} ${r.publisher.name}`).includes(term)),
  );
  const counts = { all: shown.length, draft: 0, published: 0, closed: 0 };
  for (const r of shown) counts[r.status] += 1;
  return { items: status ? shown.filter((r) => r.status === status) : shown, counts };
}

/* Editor de una encuesta por id (F-05). `null` = no existe → notFound(). */
export async function getAdminSurvey(id: string): Promise<SurveyAdminDetailVM | null> {
  return allSurveys().find((s) => s.id === id) ?? null;
}

/* Escrituras simuladas: no cambian ningún dato (DEC-006, DEC-073). Los contratos ya son los definitivos. */
export async function saveSurveyDraft(_survey: SurveyAdminDetailVM): Promise<Simulated> {
  return { simulated: true };
}

export async function publishSurvey(_surveyId: string): Promise<Simulated> {
  return { simulated: true };
}

export async function closeSurvey(_surveyId: string): Promise<Simulated> {
  return { simulated: true };
}
