import { StatusBadge } from '@/components/StatusBadge';
import type { SurveyAdminStatus } from '@/lib/models/survey-admin';

/* Estado de una encuesta en el backoffice (F-05). Un único sello por fila o cabecera; la publicada es el único verde. */
const labels: Record<SurveyAdminStatus, { label: string; tone: 'neutral' | 'success' }> = {
  draft: { label: 'Borrador', tone: 'neutral' },
  published: { label: 'Publicada', tone: 'success' },
  closed: { label: 'Cerrada', tone: 'neutral' },
};

export function SurveyStatusBadge({ status }: { status: SurveyAdminStatus }) {
  return <StatusBadge tone={labels[status].tone}>{labels[status].label}</StatusBadge>;
}
