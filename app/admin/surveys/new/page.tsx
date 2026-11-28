import type { Metadata } from 'next';
import { SurveyEditor } from '@/components/survey/editor/SurveyEditor';
import { publishSurveyAction, closeSurveyAction, saveSurvey } from '@/lib/actions/survey-admin';
import { emptySurvey } from '@/lib/models/survey-admin';
import { getPublishers } from '@/lib/services/survey-admin';

export const metadata: Metadata = { title: 'Nueva encuesta · BeWay', robots: { index: false } };

/* Encuesta nueva (F-05). Admin elige la empresa que publica; por defecto, CLH (DEC-016). Nada se guarda de verdad (DEC-006). */
export default async function NewSurveyPage() {
  const publishers = await getPublishers();
  const survey = emptySurvey('cmp-clh');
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
