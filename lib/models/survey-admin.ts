/* View Models del editor de encuestas de Admin CLH (F-05, BE-018). Las preguntas y secciones son las de lib/models/survey,
   para que el editor y la vista previa de Talent usen el mismo tipo (DEC-016). Admin direcciona por `id` (DEC-011). */
import type { SurveyQuestionVM, SurveySectionVM } from './survey';

export type SurveyAdminStatus = 'draft' | 'published' | 'closed';

export const SURVEY_ADMIN_STATUSES: SurveyAdminStatus[] = ['draft', 'published', 'closed'];

export type SurveyAdminRowVM = {
  id: string;
  title: string;
  publisher: { id: string; name: string };
  status: SurveyAdminStatus;
  opensAt?: string;
  closesAt?: string;
  /* Respuestas de ejemplo. Con alguna, las preguntas ya no se editan (BE-018). */
  responses: number;
};

export type SurveyAdminDetailVM = {
  id: string;
  title: string;
  summary: string;
  intro: string;
  privacyNote: string;
  estimatedMinutes: number;
  /* Id de la empresa que publica (cmp-…). CLH es `cmp-clh` por defecto (DEC-016). */
  publisherId: string;
  status: SurveyAdminStatus;
  opensAt?: string;
  closesAt?: string;
  consent: { text: string; required: boolean };
  /* Audiencia (DEC-016, OI-017): seguidores de la empresa y personas con su categoría entre sus intereses. */
  audience: { follows: boolean; interested: boolean };
  responses: number;
  sections: SurveySectionVM[];
};

export type SurveyAdminFilter = { q?: string; status?: SurveyAdminStatus; company?: string };

/* `counts` cuenta por estado con la búsqueda y la empresa aplicadas, para que las pestañas digan cuántas hay. */
export type SurveyAdminPageVM = {
  items: SurveyAdminRowVM[];
  counts: Record<SurveyAdminStatus | 'all', number>;
};

export type PublisherVM = { id: string; slug: string; name: string };

/* Un error por campo: `key` es el id del campo afectado (`title`, `consent`, `audience`, `dates`, `sections`, un id de
   sección o de pregunta). El editor marca el campo y lista el mensaje. */
export type SurveyAdminError = { key: string; message: string };

export function surveyErrors(s: SurveyAdminDetailVM): SurveyAdminError[] {
  const errors: SurveyAdminError[] = [];
  if (!s.title.trim()) errors.push({ key: 'title', message: 'El título es obligatorio.' });
  if (!(s.estimatedMinutes >= 1)) errors.push({ key: 'minutes', message: 'Indica al menos 1 minuto.' });
  if (s.consent.required && !s.consent.text.trim()) errors.push({ key: 'consent', message: 'El consentimiento necesita su texto.' });
  if (!s.audience.follows && !s.audience.interested) errors.push({ key: 'audience', message: 'Elige al menos una audiencia.' });
  if (s.opensAt && s.closesAt && s.closesAt < s.opensAt) {
    errors.push({ key: 'dates', message: 'La fecha de cierre es anterior a la de apertura.' });
  }
  const questions = s.sections.flatMap((sec) => sec.questions);
  if (questions.length === 0) errors.push({ key: 'sections', message: 'Añade al menos una pregunta.' });
  for (const sec of s.sections) {
    if (!sec.title.trim()) errors.push({ key: sec.id, message: 'Cada sección necesita un título.' });
  }
  for (const q of questions) {
    if (!q.prompt.trim()) errors.push({ key: q.id, message: 'Cada pregunta necesita su enunciado.' });
    if ((q.type === 'single' || q.type === 'multiple') && (q.options.length < 2 || q.options.some((o) => !o.label.trim()))) {
      errors.push({ key: q.id, message: 'Las opciones necesitan texto y hay que poner al menos dos.' });
    }
    if (q.type === 'scale' && (!q.minLabel.trim() || !q.maxLabel.trim())) {
      errors.push({ key: q.id, message: 'La escala necesita los dos extremos.' });
    }
    if (q.type === 'multiple' && q.max !== undefined && !(q.max >= 1)) {
      errors.push({ key: q.id, message: 'El máximo de opciones es de al menos 1, o déjalo vacío.' });
    }
    if ((q.type === 'short-text' || q.type === 'long-text') && !(q.maxLength >= 1)) {
      errors.push({ key: q.id, message: 'La longitud máxima es de al menos 1 carácter.' });
    }
  }
  return errors;
}

/* Id nuevo para secciones, preguntas y opciones creadas en el editor. Solo local hasta que exista BE-018. */
export const tempId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export function newQuestion(type: SurveyQuestionVM['type'], id: string): SurveyQuestionVM {
  const base = { id, prompt: '', required: true };
  switch (type) {
    case 'single':
    case 'multiple':
      return { ...base, type, options: [{ value: tempId('op'), label: '' }, { value: tempId('op'), label: '' }] };
    case 'scale':
      return { ...base, type, max: 5, minLabel: 'Nada', maxLabel: 'Mucho' };
    default:
      return { ...base, type, maxLength: type === 'short-text' ? 80 : 500 };
  }
}

export const newSection = (): SurveySectionVM => ({ id: tempId('sec'), title: '', questions: [] });

/* Encuesta nueva: una sección con una pregunta vacía, y la empresa que la publica (por defecto CLH). */
export function emptySurvey(publisherId: string): SurveyAdminDetailVM {
  const section = newSection();
  return {
    id: tempId('srv'),
    title: '',
    summary: '',
    intro: '',
    privacyNote: '',
    estimatedMinutes: 5,
    publisherId,
    status: 'draft',
    consent: { text: '', required: true },
    audience: { follows: true, interested: true },
    responses: 0,
    sections: [{ ...section, questions: [newQuestion('single', tempId('q'))] }],
  };
}
