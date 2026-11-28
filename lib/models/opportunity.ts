/* View Models de oportunidades y candidatura del frontend. Cuando exista la API, un adapter traduce sus DTO a estos tipos (ARCHITECTURE §4). */

import type { CompanyRefVM } from '@/lib/models/company';

export type OpportunityModality = 'presencial' | 'remoto' | 'hibrido';
export type OpportunityType = 'empleo' | 'practicas';

/* Tarjeta del catálogo y cabecera del detalle. `closesAt` en AAAA-MM-DD. Nunca lleva enlace externo de candidatura. */
export type OpportunityCardVM = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  modality: OpportunityModality;
  type: OpportunityType;
  location: string;
  closesAt: string;
  company: CompanyRefVM;
};

/* Detalle: los tres bloques de la ficha 28. */
export type OpportunityDetailVM = OpportunityCardVM & {
  /* "Tu papel en el equipo.": un párrafo y sus puntos. */
  role: { intro: string; items: string[] };
  /* "Lo que buscamos.": puntos. */
  lookingFor: string[];
  /* "Cómo sería el proceso.": pasos en orden. */
  process: string[];
};

export type OpportunityFilter = {
  q?: string;
  /* Slug de la empresa (`?company=`). */
  companySlug?: string;
  modality?: OpportunityModality;
  type?: OpportunityType;
};

/* Registro del fixture: la oportunidad con el id de su empresa, sin el objeto de empresa. */
export type OpportunityRecord = Omit<OpportunityDetailVM, 'company'> & { companyId: string };

/* Lo que la candidatura lleva al enviarse. `confirmed` debe ser true: la casilla de autoría es obligatoria. */
export type ApplicationInputVM = {
  motivation: string;
  portfolio?: string;
  confirmed: boolean;
};

/* Solo lo que el paso de perfil muestra: el flujo no recibe el perfil completo (payload RSC mínimo). */
export type ApplicantProfileVM = {
  displayName: string;
  headline: string;
  experienceCount: number;
  skillsCount: number;
};

/* Límites de la candidatura. La interfaz los aplica y el servidor los vuelve a comprobar. */
export const APPLICATION_LIMITS = { motivation: 2000, portfolio: 300 } as const;

/* Enlace de portfolio válido: solo http o https. */
export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
