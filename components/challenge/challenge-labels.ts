import { formatDate } from '@/lib/format';
import type { ChallengeKind, ChallengeParticipation, ChallengeStatus, ChallengeVM } from '@/lib/models/challenge';

/* Textos de challenges y miniproyectos, compartidos por el catálogo, el detalle y la propuesta. Sin datos ni efectos. */

export const statusBadge: Record<ChallengeStatus, { label: string; tone: 'success' | 'neutral' }> = {
  open: { label: 'Abierto', tone: 'success' },
  soon: { label: 'Próximamente', tone: 'neutral' },
  closed: { label: 'Cerrado', tone: 'neutral' },
};

export const participationLabel: Record<ChallengeParticipation, string> = {
  none: 'Sin empezar',
  draft: 'Borrador',
  submitted: 'Enviada',
};

/* "Cierra el 30 ene 2027" / "Cerró el 31 oct 2026". Sin plazo, la convocatoria lo dice. */
export function deadlineText(status: ChallengeStatus, deadline: string | null): string {
  if (!deadline) return status === 'closed' ? 'Cerrado' : 'Según convocatoria';
  return `${status === 'closed' ? 'Cerró' : 'Cierra'} el ${formatDate(deadline)}`;
}

/* Aviso simulado tras unirse o empezar. Lo muestra el panel y el formulario de propuesta. */
export const joinNotice: Record<ChallengeKind, string> = {
  challenge: 'No hemos guardado tu inscripción. En la demo, tu inscripción solo vale en esta sesión.',
  miniproject: 'No hemos guardado que empiezas este proyecto. En la demo, tu inicio solo vale en esta sesión.',
};

/* Empresas de un catálogo, sin repetir, para el selector. */
export const companyOptions = (items: ChallengeVM[]) =>
  [...new Map(items.map((c) => [c.company.slug, { value: c.company.slug, label: c.company.name }])).values()];
