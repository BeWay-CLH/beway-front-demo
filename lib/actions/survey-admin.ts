'use server';

import { type SurveyAdminDetailVM, surveyErrors } from '@/lib/models/survey-admin';
import { hasRole, requireSession } from '@/lib/session';
import { closeSurvey, getAdminSurvey, publishSurvey, saveSurveyDraft } from '@/lib/services/survey-admin';

/* Escrituras de encuestas (F-05). Solo Admin CLH: el rol se comprueba aquí, no solo en el layout (BE-003). Todas devuelven
   una simulación (DEC-006). La frontera vuelve a leer lo guardado (BE-061): lo que envía el cliente no decide el estado ni
   las respuestas. Motivos: not-found, conflict, invalid-survey y locked (DEC-073). */

async function requireAdmin() {
  const session = await requireSession();
  if (!hasRole(session, 'admin')) throw new Error('forbidden');
}

/* Lo guardado manda. Un borrador nuevo aún no existe en el servidor (BE-018): se acepta solo como borrador sin respuestas. */
async function currentOf(survey: SurveyAdminDetailVM): Promise<SurveyAdminDetailVM> {
  const stored = await getAdminSurvey(survey.id);
  if (stored) return stored;
  if (survey.status !== 'draft' || survey.responses > 0) throw new Error('not-found');
  return survey;
}

/* Con respuestas, las secciones y preguntas no cambian; los datos, la audiencia y las fechas sí. */
function assertEditable(current: SurveyAdminDetailVM, survey: SurveyAdminDetailVM) {
  if (current.responses > 0 && JSON.stringify(current.sections) !== JSON.stringify(survey.sections)) throw new Error('locked');
}

export async function saveSurvey(survey: SurveyAdminDetailVM) {
  await requireAdmin();
  const current = await currentOf(survey);
  if (current.status !== survey.status) throw new Error('conflict');
  if (surveyErrors(survey).length > 0) throw new Error('invalid-survey');
  assertEditable(current, survey);
  return saveSurveyDraft(survey);
}

export async function publishSurveyAction(survey: SurveyAdminDetailVM) {
  await requireAdmin();
  const current = await currentOf(survey);
  if (current.status !== 'draft') throw new Error('conflict');
  if (surveyErrors(survey).length > 0) throw new Error('invalid-survey');
  assertEditable(current, survey);
  return publishSurvey(survey.id);
}

export async function closeSurveyAction(surveyId: string) {
  await requireAdmin();
  const current = await getAdminSurvey(surveyId);
  if (!current) throw new Error('not-found');
  if (current.status !== 'published') throw new Error('conflict');
  return closeSurvey(surveyId);
}
