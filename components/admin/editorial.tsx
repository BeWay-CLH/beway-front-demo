import { StatusBadge } from '@/components/StatusBadge';
import type { EditorialStatus } from '@/lib/models/editorial';

/* Estado editorial de una ficha (F-02). Un único `Badge` por fila; el tono sigue la regla de estados del DS:
   teal para lo que está en marcha, aviso para lo que espera cambios, neutro para lo cerrado. */
const labels: Record<EditorialStatus, { label: string; tone: 'neutral' | 'accent' | 'success' | 'warning' }> = {
  draft: { label: 'Borrador', tone: 'neutral' },
  'in-review': { label: 'En revisión', tone: 'accent' },
  published: { label: 'Publicada', tone: 'success' },
  'changes-requested': { label: 'Cambios pedidos', tone: 'warning' },
  archived: { label: 'Archivada', tone: 'neutral' },
};

export const EDITORIAL_STATUSES = Object.keys(labels) as EditorialStatus[];

export function EditorialBadge({ status }: { status: EditorialStatus }) {
  return <StatusBadge tone={labels[status].tone}>{labels[status].label}</StatusBadge>;
}
