/* View Models de challenges y miniproyectos (fichas 16-20). Cuando exista la API, un adapter traduce sus DTO a estos tipos (ARCHITECTURE §4).
   Un challenge lo plantea una empresa; un miniproyecto es una práctica individual guiada (BE-030). */

import type { CompanyRefVM } from './company';

export type ChallengeKind = 'challenge' | 'miniproject';
export type ChallengeStatus = 'open' | 'closed' | 'soon';
/* Estado de la participación de la persona. `none` = nunca se ha unido ni ha empezado (BE-031). */
export type ChallengeParticipation = 'none' | 'draft' | 'submitted';

export type ChallengeVM = {
  id: string;
  slug: string;
  kind: ChallengeKind;
  title: string;
  summary: string;
  company: CompanyRefVM;
  /* Sector de la empresa que lo plantea (su categoría). */
  sector: string;
  status: ChallengeStatus;
  /* Formato como frase corta: "Equipo de 2 a 4 personas", "Práctica individual". */
  format: string;
  /* null = "Según convocatoria". */
  deadline: string | null;
  participation: ChallengeParticipation;
};

/* Briefing: lo que se lee en el detalle. */
export type ChallengeDetailVM = ChallengeVM & {
  startingPoint: string;
  deliverables: string[];
  review: string;
};

/* Propuesta que escribe la persona. Vive en el navegador (sessionStorage) hasta que exista backend (BE-032). */
export type ProposalDraft = {
  title: string;
  problem: string;
  proposal: string;
  workUrl: string;
  authorship: boolean;
};

export type ChallengeFilter = {
  q?: string;
  companySlug?: string;
  kind?: ChallengeKind;
  status?: ChallengeStatus;
  /* Con esta persona, su participación (BE-031). Sin ella, todo sale como `none`. */
  userId?: string;
};

/* Registro del fixture: todo lo que guarda un challenge, incluido lo de cada persona. */
export type ChallengeRecord = Omit<ChallengeDetailVM, 'company' | 'sector' | 'participation'> & {
  companyId: string;
  /* Por id de usuario. Sin entrada = sin participación. */
  participationByUser?: Record<string, Exclude<ChallengeParticipation, 'none'>>;
  /* Propuesta ya escrita por cada persona en este challenge (BE-032). Sin entrada = sin propuesta. */
  proposalByUser?: Record<string, ProposalDraft>;
};
