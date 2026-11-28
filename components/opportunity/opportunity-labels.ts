import { formatDate } from '@/lib/format';
import type { OpportunityCardVM, OpportunityModality, OpportunityType } from '@/lib/models/opportunity';

/* Textos y enlaces de oportunidades, compartidos por el catálogo, la ficha y la candidatura. Sin datos ni efectos. */

export const modalityLabel: Record<OpportunityModality, string> = { presencial: 'Presencial', remoto: 'Remoto', hibrido: 'Híbrido' };
export const typeLabel: Record<OpportunityType, string> = { empleo: 'Empleo', practicas: 'Prácticas' };
export const modalities = Object.keys(modalityLabel) as OpportunityModality[];
export const types = Object.keys(typeLabel) as OpportunityType[];

/* "Remoto · Prácticas · Madrid" para una línea de apoyo. */
export const metaText = (o: Pick<OpportunityCardVM, 'modality' | 'type' | 'location'>) =>
  `${modalityLabel[o.modality]} · ${typeLabel[o.type]} · ${o.location}`;

export const closesText = (o: Pick<OpportunityCardVM, 'closesAt'>) => `Cierra el ${formatDate(o.closesAt)}`;

/* Query string con solo los filtros activos. `saved` marca la vista de guardadas (?saved=1). */
export function opportunityQuery(f: { q?: string; companySlug?: string; modality?: string; type?: string; saved?: boolean }): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.companySlug) p.set('company', f.companySlug);
  if (f.modality) p.set('modality', f.modality);
  if (f.type) p.set('type', f.type);
  if (f.saved) p.set('saved', '1');
  const query = p.toString();
  return query ? `?${query}` : '';
}
