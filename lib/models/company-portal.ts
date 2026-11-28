/* View Models del Company Portal (bloque G). Un representante solo ve lo de su empresa (`Session.companyId`).
   Cuando exista la API, un adapter traduce sus DTO a estos tipos (ARCHITECTURE §4). */

export type PortalCompanyVM = { id: string; slug: string; name: string; category: string; status: string };

export type ProposalStatus = 'new' | 'reviewed' | 'shortlisted';

/* Propuesta que una persona envió a un challenge de la empresa (BE-032). */
export type ProposalVM = {
  id: string;
  challengeId: string;
  challengeTitle: string;
  authorName: string;
  title: string;
  submittedAt: string;
  status: ProposalStatus;
};

export type ApplicationStage = 'new' | 'viewed' | 'interview';

/* Candidatura a una oportunidad. Solo se muestra si la persona consintió compartir su perfil con la empresa (BE-070). */
export type ApplicationVM = {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  applicantName: string;
  headline: string;
  username?: string;
  appliedAt: string;
  stage: ApplicationStage;
};

export type ApplicationsVM = { items: ApplicationVM[]; hiddenWithoutConsent: number };

export type TalentVM = { userId: string; username: string; displayName: string; headline: string; location: string; skills: string[] };

export type AmbassadorVM = {
  id: string;
  name: string;
  role: string;
  program: string;
  status: 'active' | 'invited';
  sessions: number;
};

export type AnalyticsVM = {
  period: string;
  metrics: { label: string; value: number; icon: string; hint: string }[];
  topContent: { id: string; title: string; kind: string; views: number; actions: number }[];
};

export type PortalSummaryVM = {
  company: PortalCompanyVM;
  counts: {
    surveys: number;
    surveysPublished: number;
    courses: number;
    coursesPublished: number;
    challenges: number;
    proposalsNew: number;
    opportunities: number;
    applicationsNew: number;
    followers: number;
  };
};

export const PROPOSAL_LABEL: Record<ProposalStatus, string> = { new: 'Nueva', reviewed: 'Revisada', shortlisted: 'Preseleccionada' };
export const STAGE_LABEL: Record<ApplicationStage, string> = { new: 'Nueva', viewed: 'Vista', interview: 'Entrevista' };
