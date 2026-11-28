/* View Models del panel Talent (fichas 21-22) y de la actividad del perfil (ficha 23). Cuando exista BE-021, un adapter
   traduce su respuesta a estos tipos (ARCHITECTURE §4). */

import type { ChallengeVM } from './challenge';
import type { CompanyCardVM } from './company';
import type { CredentialVM } from './course';
import type { OpportunityCardVM } from './opportunity';
import type { SurveySummaryVM } from './survey';

/* El bloque navy "Próximo paso" sale del estado real: un curso con progreso del servidor o el siguiente apartado del perfil. */
export type NextStepVM =
  | { kind: 'course'; title: string; company: string; done: number; total: number; percent: number; href: string; cta: string }
  | { kind: 'profile'; title: string; description: string; percent: number; href: string; cta: string };

/* Una fila de "Tu semana": un plazo real (encuesta que cierra o curso que empieza). `date` en AAAA-MM-DD para ordenar. */
export type WeekItemVM = { id: string; title: string; when: string; href: string; date: string; surveyId?: string };

export type SuggestedCompanyVM = Pick<CompanyCardVM, 'id' | 'slug' | 'name' | 'category' | 'logo'>;

/* Lo que pinta una fila de "Tu voz también cuenta". */
export type DashboardSurveyVM = Pick<SurveySummaryVM, 'id' | 'slug' | 'title' | 'publisher' | 'estimatedMinutes' | 'closesAt' | 'participation'>;

/* Una cifra de "Mi actividad en BEWAY" (ficha 23): siempre un recuento real. */
export type ActivityRowVM = { label: string; value: number };

/* Evento de ejemplo (ficha 22). Sin enlace: no hay página de evento todavía. */
export type EventVM = { id: string; title: string; date: string; place: string };

export type TalentDashboardVM = {
  greetingName: string;
  completionPercent: number;
  nextStep: NextStepVM;
  week: WeekItemVM[];
  /* Empresas publicadas de las categorías que le interesan, en orden del catálogo. Sin puntuación. */
  interests: string[];
  interestCompanies: SuggestedCompanyVM[];
  /* Ids que ya sigue según el servidor; el navegador aplica encima los cambios simulados (C-05). */
  followedIds: string[];
  opportunities: OpportunityCardVM[];
  challenges: ChallengeVM[];
  credentials: CredentialVM[];
  /* Abiertas, para esta persona y sin completar, las que cierran antes primero. El navegador quita las enviadas. */
  surveys: DashboardSurveyVM[];
};
