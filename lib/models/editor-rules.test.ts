/* Test de las reglas del editor de encuestas y cursos de Admin CLH (F-05, F-06). Ejecutar desde la raíz del proyecto:
   node --experimental-strip-types lib/models/editor-rules.test.ts
   Mismo resolver que lib/services/challenges.test.ts: traduce el alias "@/" y los imports sin extensión de Next. */
import assert from 'node:assert/strict';
import { register } from 'node:module';
import type { SurveyQuestionVM } from './survey';

const root = new URL('../../', import.meta.url).href;
const resolver = `
const ROOT = ${JSON.stringify(root)};
export async function resolve(specifier, context, nextResolve) {
  const target = specifier.startsWith('@/') ? ROOT + specifier.slice(2) : specifier;
  try {
    return await nextResolve(target, context);
  } catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    return nextResolve(target + '.ts', context);
  }
}`;
register(`data:text/javascript,${encodeURIComponent(resolver)}`);

const survey = await import('./survey-admin');
const course = await import('./course-admin');

const keys = (errors: { key: string }[]) => errors.map((e) => e.key);

const validSurvey = () => ({
  ...survey.emptySurvey('cmp-clh'),
  title: 'Encuesta',
  consent: { text: 'Acepto responder', required: true },
  sections: [
    {
      id: 'sec',
      title: 'Sección',
      questions: [{ id: 'q', type: 'single' as const, prompt: '¿Cuál?', required: true, options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }],
    },
  ],
});

assert.deepEqual(keys(survey.surveyErrors(validSurvey())), [], 'una encuesta completa no tiene errores');
assert.ok(keys(survey.surveyErrors(survey.emptySurvey('cmp-clh'))).includes('title'), 'sin título hay error');
assert.ok(
  keys(survey.surveyErrors({ ...validSurvey(), opensAt: '2026-11-10', closesAt: '2026-11-01' })).includes('dates'),
  'cierre anterior a la apertura es error',
);
assert.ok(
  keys(survey.surveyErrors({ ...validSurvey(), audience: { follows: false, interested: false } })).includes('audience'),
  'sin audiencia es error',
);
const oneOption = {
  ...validSurvey(),
  sections: [
    {
      id: 'sec',
      title: 'Sección',
      questions: [{ id: 'q', type: 'single' as const, prompt: '¿Cuál?', required: true, options: [{ value: 'a', label: 'A' }] }],
    },
  ],
};
assert.ok(keys(survey.surveyErrors(oneOption)).includes('q'), 'una opción sola es error');
assert.ok(keys(survey.surveyErrors({ ...validSurvey(), estimatedMinutes: 0 })).includes('minutes'), 'cero minutos es error');
const withQuestion = (q: SurveyQuestionVM) => ({ ...validSurvey(), sections: [{ id: 'sec', title: 'Sección', questions: [q] }] });
const textQuestion = { id: 'q', type: 'short-text' as const, prompt: 'Texto', required: true, maxLength: 0 };
assert.ok(keys(survey.surveyErrors(withQuestion(textQuestion))).includes('q'), 'longitud máxima 0 es error');
const multiQuestion = {
  id: 'q',
  type: 'multiple' as const,
  prompt: 'Varias',
  required: true,
  max: 0,
  options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }],
};
assert.ok(keys(survey.surveyErrors(withQuestion(multiQuestion))).includes('q'), 'máximo de opciones 0 es error');
assert.deepEqual(
  keys(survey.surveyErrors(withQuestion({ ...multiQuestion, max: undefined }))),
  [],
  'máximo de opciones vacío es sin límite',
);

const validCourse = () => ({
  ...course.emptyCourse('clh'),
  title: 'Curso',
  summary: 'Resumen',
  durationLabel: '4 semanas',
  syllabus: [{ title: 'Tema 1' }],
});

assert.deepEqual(keys(course.courseErrors(validCourse())), [], 'un curso completo no tiene errores');
assert.deepEqual(
  keys(course.courseErrors(course.emptyCourse(null))).sort(),
  ['company', 'duration', 'summary', 'syllabus', 'title'],
  'un curso vacío marca cada apartado obligatorio',
);
assert.ok(keys(course.courseErrors({ ...validCourse(), syllabus: [{ title: '' }] })).includes('syllabus-0'), 'apartado sin título es error');
assert.ok(
  keys(course.courseErrors({ ...validCourse(), enrollment: { kind: 'external' as const, url: 'http://x' } })).includes('enrollment'),
  'enlace que no es https es error',
);

console.log('editor-rules: ok');
