import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SurveyEditor } from '@/components/survey/editor/SurveyEditor';
import { closeSurveyAction, publishSurveyAction, saveSurvey } from '@/lib/actions/survey-admin';
import { getAdminSurvey, getPublishers } from '@/lib/services/survey-admin';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const survey = await getAdminSurvey(id);
  return {
    title: survey ? `Editar ${survey.title} · BeWay` : 'Encuesta no encontrada · BeWay',
    robots: { index: false },
  };
}

/* Editor de encuesta (F-05). Se busca por id (DEC-011); un id que no existe da 404 dentro del backoffice. */
export default async function EditSurveyPage({ params }: Props) {
  const { id } = await params;
  const [survey, publishers] = await Promise.all([getAdminSurvey(id), getPublishers()]);
  if (!survey) notFound();
  return (
    <SurveyEditor
      survey={survey}
      scope={{ kind: 'admin', publishers }}
      onSave={saveSurvey}
      onPublish={publishSurveyAction}
      onClose={closeSurveyAction}
    />
  );
}
