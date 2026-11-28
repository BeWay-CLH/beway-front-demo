import { StatusBadge } from '@/components/StatusBadge';
import type { CourseAdminStatus } from '@/lib/models/course-admin';

/* Estado de un curso en el backoffice (F-06). Un único sello por fila o cabecera; el publicado es el único verde. */
const labels: Record<CourseAdminStatus, { label: string; tone: 'neutral' | 'success' }> = {
  draft: { label: 'Borrador', tone: 'neutral' },
  published: { label: 'Publicado', tone: 'success' },
  closed: { label: 'Cerrado', tone: 'neutral' },
};

export function CourseStatusBadge({ status }: { status: CourseAdminStatus }) {
  return <StatusBadge tone={labels[status].tone}>{labels[status].label}</StatusBadge>;
}
