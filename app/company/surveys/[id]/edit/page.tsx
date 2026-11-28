import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SurveyEditor } from '@/components/survey/editor/SurveyEditor';
import { closePortalSurvey, publishPortalSurvey, savePortalSurvey } from '@/lib/actions/company-portal';
import { requireCompanyId } from '@/lib/company-session';
import { getPortalPublisher, getPortalSurvey } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Editar encuesta · BeWay', robots: { index: false } };

/* Editor de encuesta con alcance empresa. Una encuesta de otra empresa da 404: para un representante no existe. */
export default async function EditCompanySurveyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const companyId = await requireCompanyId();
  const [survey, publisher] = await Promise.all([getPortalSurvey(companyId, id), getPortalPublisher(companyId)]);
  if (!survey || !publisher) notFound();
  return (
    <SurveyEditor
      survey={survey}
      scope={{ kind: 'company', publisher }}
      onSave={savePortalSurvey}
      onPublish={publishPortalSurvey}
      onClose={closePortalSurvey}
    />
  );
}
