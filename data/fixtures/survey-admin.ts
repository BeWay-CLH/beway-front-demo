import type { SurveyAdminDetailVM } from '@/lib/models/survey-admin';

/* Datos ficticios: borradores de encuesta del backoffice de Admin CLH (F-05). La demo lo rotula como "Datos de ejemplo". Las
   publicadas y cerradas salen de data/fixtures/surveys.ts; aquí solo los borradores, que no se ven en Talent.
   TODO(seed): los borradores no existen en el backend hasta BE-018; la audiencia de cada encuesta publicada es "ambas" por defecto. */

const PRIVACY_NOTE =
  'CLH verá tus respuestas junto a tu nombre. Las empresas del ecosistema solo verán resultados agregados.';

export const draftSurveyRecords: SurveyAdminDetailVM[] = [
  {
    id: 'srv-clh-entrevistas',
    title: 'Cómo preparas una entrevista',
    summary: 'Qué haces antes de una entrevista y dónde te cuesta más.',
    intro: 'Queremos saber cómo te preparas para una entrevista para diseñar la formación de comunicación del próximo trimestre.',
    privacyNote: PRIVACY_NOTE,
    estimatedMinutes: 4,
    publisherId: 'cmp-clh',
    status: 'draft',
    consent: { text: 'Entiendo quién verá mis respuestas y acepto contestar esta encuesta.', required: true },
    audience: { follows: true, interested: false },
    responses: 0,
    sections: [
      {
        id: 'sec-preparacion',
        title: 'Tu preparación',
        questions: [
          {
            id: 'q-prep-tiempo',
            type: 'scale',
            prompt: '¿Cuánto tiempo dedicas a preparar una entrevista?',
            required: true,
            max: 5,
            minLabel: 'Poco',
            maxLabel: 'Mucho',
          },
          {
            id: 'q-prep-fuentes',
            type: 'multiple',
            prompt: '¿Qué usas para prepararte?',
            help: 'Elige hasta dos.',
            required: false,
            max: 2,
            options: [
              { value: 'web', label: 'Información de la empresa' },
              { value: 'simulacro', label: 'Simulacros con alguien' },
              { value: 'ejemplos', label: 'Ejemplos de respuestas' },
            ],
          },
        ],
      },
      {
        id: 'sec-dificultad',
        title: 'Lo que más te cuesta',
        questions: [
          {
            id: 'q-prep-freno',
            type: 'long-text',
            prompt: '¿Qué es lo que más te cuesta en una entrevista?',
            required: false,
            maxLength: 400,
          },
        ],
      },
    ],
  },
  {
    id: 'srv-metrovia-sedes',
    title: 'Dónde te gustaría trabajar en movilidad',
    summary: 'Qué sedes y tareas de movilidad te interesan para tus prácticas.',
    intro: 'Metrovía quiere conocer qué tareas de movilidad te interesan para ofrecer prácticas mejor pensadas.',
    privacyNote: PRIVACY_NOTE,
    estimatedMinutes: 3,
    publisherId: 'cmp-metrovia',
    status: 'draft',
    consent: { text: 'Acepto que Metrovía vea mis respuestas.', required: true },
    audience: { follows: true, interested: true },
    responses: 0,
    sections: [
      {
        id: 'sec-tareas',
        title: 'Tareas',
        questions: [
          {
            id: 'q-mov-tarea',
            type: 'single',
            prompt: '¿Qué tipo de tarea te atrae más?',
            required: true,
            options: [
              { value: 'planificacion', label: 'Planificar rutas y horarios' },
              { value: 'datos', label: 'Analizar datos de viajeros' },
              { value: 'atencion', label: 'Atención a personas usuarias' },
            ],
          },
        ],
      },
    ],
  },
];
