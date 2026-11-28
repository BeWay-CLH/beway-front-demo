import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SurveyEditor } from '@/components/survey/editor/SurveyEditor';
import { closePortalSurvey, publishPortalSurvey, savePortalSurvey } from '@/lib/actions/company-portal';
import { requireCompanyId } from '@/lib/company-session';
import { emptySurvey } from '@/lib/models/survey-admin';
import { getPortalPublisher } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Nueva encuesta · BeWay', robots: { index: false } };

/* Encuesta nueva: la empresa viene de la sesión y no se puede cambiar. Nada se guarda de verdad (DEC-006). */
export default async function NewCompanySurveyPage() {
  const companyId = await requireCompanyId();
  const publisher = await getPortalPublisher(companyId);
  if (!publisher) notFound();
  return (
    <SurveyEditor
      survey={emptySurvey(companyId)}
      scope={{ kind: 'company', publisher }}
      onSave={savePortalSurvey}
      onPublish={publishPortalSurvey}
      onClose={closePortalSurvey}
    />
  );
}
