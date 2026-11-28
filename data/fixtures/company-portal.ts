import type { AmbassadorVM, AnalyticsVM, ApplicationStage, ProposalStatus } from '@/lib/models/company-portal';

/* Datos de ejemplo del Company Portal (bloque G). Todo es ficticio y la pantalla lo rotula "Ejemplo".
   Propuestas y candidaturas van por id de empresa; las candidaturas llevan el consentimiento de la persona. */

export type ProposalRecord = {
  id: string;
  companyId: string;
  challengeId: string;
  authorName: string;
  title: string;
  submittedAt: string;
  status: ProposalStatus;
};

export const proposalRecords: ProposalRecord[] = [
  { id: 'prp-1', companyId: 'cmp-datalia', challengeId: 'chl-datalia-consultas', authorName: 'Lucía Martín', title: 'Asistente con fuentes y una hoja de pruebas', submittedAt: '2026-11-18', status: 'shortlisted' },
  { id: 'prp-2', companyId: 'cmp-datalia', challengeId: 'chl-datalia-consultas', authorName: 'Ana Ruiz', title: 'Cómo medir si el asistente acierta', submittedAt: '2026-11-22', status: 'new' },
  { id: 'prp-3', companyId: 'cmp-datalia', challengeId: 'chl-datalia-tablero', authorName: 'Diego Ferrer', title: 'Un tablero con tres indicadores', submittedAt: '2026-11-24', status: 'new' },
  { id: 'prp-4', companyId: 'cmp-metrovia', challengeId: 'chl-metrovia-rutas', authorName: 'Carla Sanz', title: 'Rutas por franjas de demanda', submittedAt: '2026-11-20', status: 'reviewed' },
];

export type ApplicationRecord = {
  id: string;
  companyId: string;
  opportunityId: string;
  applicantName: string;
  headline: string;
  username?: string;
  appliedAt: string;
  stage: ApplicationStage;
  /* La persona aceptó compartir su perfil con la empresa. Sin esto, la candidatura no se enseña. */
  consent: boolean;
};

export const applicationRecords: ApplicationRecord[] = [
  { id: 'app-1', companyId: 'cmp-datalia', opportunityId: 'opp-datalia-practicas', applicantName: 'Lucía Martín', headline: 'Analista de datos junior', username: 'lucia-martin', appliedAt: '2026-11-19', stage: 'interview', consent: true },
  { id: 'app-2', companyId: 'cmp-datalia', opportunityId: 'opp-datalia-practicas', applicantName: 'Ana Ruiz', headline: 'Estudiante de Educación', username: 'ana-ruiz', appliedAt: '2026-11-23', stage: 'new', consent: true },
  { id: 'app-3', companyId: 'cmp-datalia', opportunityId: 'opp-datalia-practicas', applicantName: 'Sin consentimiento', headline: 'No visible', appliedAt: '2026-11-25', stage: 'new', consent: false },
  { id: 'app-4', companyId: 'cmp-datalia', opportunityId: 'opp-datalia-practicas', applicantName: 'Jorge Palacios', headline: 'Ingeniero de datos junior', appliedAt: '2026-11-26', stage: 'viewed', consent: true },
  { id: 'app-5', companyId: 'cmp-metrovia', opportunityId: 'opp-metrovia-datos', applicantName: 'Carla Sanz', headline: 'Analista de movilidad', appliedAt: '2026-11-21', stage: 'new', consent: true },
];

export const ambassadorRecords: (AmbassadorVM & { companyId: string })[] = [
  { id: 'amb-1', companyId: 'cmp-datalia', name: 'Mateo Quintana', role: 'Analista sénior', program: 'Mentoría en datos y analítica', status: 'active', sessions: 12 },
  { id: 'amb-2', companyId: 'cmp-datalia', name: 'Irene Bosch', role: 'Responsable de ingeniería de datos', program: 'Talento junior en datos', status: 'active', sessions: 7 },
  { id: 'amb-3', companyId: 'cmp-datalia', name: 'Pablo Nieto', role: 'Científico de datos', program: 'Mentoría en datos y analítica', status: 'invited', sessions: 0 },
];

export const analyticsRecords: Record<string, AnalyticsVM> = {
  'cmp-datalia': {
    period: 'Últimos 30 días',
    metrics: [
      { label: 'Visitas a la ficha', value: 1240, icon: 'eye', hint: 'Personas distintas que abrieron la ficha.' },
      { label: 'Nuevos seguidores', value: 86, icon: 'user-plus', hint: 'Personas que empezaron a seguir a la empresa.' },
      { label: 'Respuestas a encuestas', value: 214, icon: 'clipboard-list', hint: 'Encuestas completadas.' },
      { label: 'Inscripciones a cursos', value: 57, icon: 'graduation-cap', hint: 'Personas inscritas en sus cursos.' },
      { label: 'Propuestas recibidas', value: 18, icon: 'lightbulb', hint: 'Propuestas enviadas a sus challenges.' },
      { label: 'Candidaturas', value: 33, icon: 'briefcase', hint: 'Candidaturas a sus oportunidades.' },
    ],
    topContent: [
      { id: 'top-1', title: 'Curso de SQL para análisis', kind: 'Curso', views: 640, actions: 57 },
      { id: 'top-2', title: 'Challenge: asistente de consultas internas', kind: 'Challenge', views: 410, actions: 18 },
      { id: 'top-3', title: 'Prácticas en analítica de datos', kind: 'Oportunidad', views: 380, actions: 33 },
      { id: 'top-4', title: 'Encuesta de herramientas', kind: 'Encuesta', views: 290, actions: 214 },
    ],
  },
};
