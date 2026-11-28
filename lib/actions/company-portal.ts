'use server';

import type { CompanyModuleVM } from '@/lib/models/company';
import { type CourseAdminDetailVM, courseErrors } from '@/lib/models/course-admin';
import { moduleErrors } from '@/lib/models/editorial';
import { type SurveyAdminDetailVM, surveyErrors } from '@/lib/models/survey-admin';
import { hasRole, requireSession } from '@/lib/session';
import { closeCourse, getAdminCourse, publishCourse, saveCourseDraft } from '@/lib/services/course-admin';
import { getPortalCourse, getPortalCoursePublisher, getPortalSurvey } from '@/lib/services/company-portal';
import { saveCompanyDraft, sendCompanyToReview } from '@/lib/services/editorial';
import { closeSurvey, getAdminSurvey, publishSurvey, saveSurveyDraft } from '@/lib/services/survey-admin';

/* Escrituras del Company Portal. Solo un representante, y solo sobre su empresa: el rol y la empresa se comprueban aquí,
   no solo en el layout (BE-003). Todas devuelven una simulación (DEC-006). Las reglas de contenido se repiten en servidor. */

async function requireCompanyId() {
  const session = await requireSession();
  if (!hasRole(session, 'company') || !session.companyId) throw new Error('forbidden');
  return session.companyId;
}

export async function saveCompanyProfile(companyId: string, modules: CompanyModuleVM[]) {
  if ((await requireCompanyId()) !== companyId) throw new Error('forbidden');
  if (moduleErrors(modules).length > 0) throw new Error('invalid-modules');
  return saveCompanyDraft(companyId, modules);
}

export async function sendCompanyProfile(companyId: string) {
  if ((await requireCompanyId()) !== companyId) throw new Error('forbidden');
  return sendCompanyToReview(companyId);
}

/* Una encuesta nueva (id temporal) no existe todavía: basta con que la firme la empresa. Una existente debe ser suya. */
async function ownSurvey(survey: SurveyAdminDetailVM) {
  const companyId = await requireCompanyId();
  const stored = await getAdminSurvey(survey.id);
  if (survey.publisherId !== companyId || (stored && stored.publisherId !== companyId)) throw new Error('forbidden');
  if (surveyErrors(survey).length > 0) throw new Error('invalid-survey');
}

export async function savePortalSurvey(survey: SurveyAdminDetailVM) {
  await ownSurvey(survey);
  return saveSurveyDraft(survey);
}

export async function publishPortalSurvey(survey: SurveyAdminDetailVM) {
  await ownSurvey(survey);
  return publishSurvey(survey.id);
}

export async function closePortalSurvey(surveyId: string) {
  const companyId = await requireCompanyId();
  if (!(await getPortalSurvey(companyId, surveyId))) throw new Error('forbidden');
  return closeSurvey(surveyId);
}

/* Igual que las encuestas: un curso nuevo (id temporal) lo firma la empresa; uno existente debe ser suyo. */
async function ownCourse(course: CourseAdminDetailVM) {
  const companyId = await requireCompanyId();
  const [publisher, stored] = await Promise.all([getPortalCoursePublisher(companyId), getAdminCourse(course.id)]);
  if (!publisher || course.companySlug !== publisher.slug || (stored && stored.companySlug !== publisher.slug)) throw new Error('forbidden');
  if (courseErrors(course).length > 0) throw new Error('invalid-course');
}

export async function savePortalCourse(course: CourseAdminDetailVM) {
  await ownCourse(course);
  return saveCourseDraft(course);
}

export async function publishPortalCourse(course: CourseAdminDetailVM) {
  await ownCourse(course);
  return publishCourse(course.id);
}

export async function closePortalCourse(courseId: string) {
  const companyId = await requireCompanyId();
  if (!(await getPortalCourse(companyId, courseId))) throw new Error('forbidden');
  return closeCourse(courseId);
}
