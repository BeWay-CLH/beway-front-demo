import type { LessonKind } from '@/lib/models/lesson';

/* Aula de ejemplo (BE-028). Datos ficticios, TODO(seed): sustituir por el contenido real del curso.
   Solo cubre los dos cursos con inscripción de ejemplo. Los módulos siguen el mismo orden que el temario del curso
   (`syllabus` en data/fixtures/courses.ts), que la ficha usa para emparejar cada módulo con su fila. Sin vídeo ni URLs. */

export type LessonRecord = {
  id: string;
  title: string;
  kind: LessonKind;
  durationMin: number;
  description: string;
  resources: string[];
};

export type LessonModuleRecord = {
  id: string;
  courseSlug: string;
  title: string;
  lessons: LessonRecord[];
};

export const lessonModuleRecords: LessonModuleRecord[] = [
  {
    id: 'sql-1',
    courseSlug: 'sql-para-analisis-de-datos',
    title: 'Tablas, filas y columnas',
    lessons: [
      { id: 'sql-1-1', title: 'Qué guarda una base de datos', kind: 'video', durationMin: 8, description: 'Tablas, claves y relaciones explicadas con un ejemplo de tienda.', resources: ['Glosario del módulo'] },
      { id: 'sql-1-2', title: 'Leer una tabla paso a paso', kind: 'video', durationMin: 10, description: 'Cómo localizar filas y columnas antes de escribir ninguna consulta.', resources: ['Conjunto de datos de ejemplo'] },
      { id: 'sql-1-3', title: 'Primeras consultas con SELECT', kind: 'text', durationMin: 12, description: 'Escribir tu primera consulta y entender qué devuelve.', resources: ['Hoja de ejercicios 1'] },
    ],
  },
  {
    id: 'sql-2',
    courseSlug: 'sql-para-analisis-de-datos',
    title: 'Filtrar y ordenar',
    lessons: [
      { id: 'sql-2-1', title: 'Filtrar con WHERE', kind: 'video', durationMin: 11, description: 'Condiciones simples y combinadas para quedarte solo con lo que necesitas.', resources: ['Chuleta de operadores'] },
      { id: 'sql-2-2', title: 'Ordenar y limitar resultados', kind: 'video', durationMin: 9, description: 'ORDER BY y LIMIT para ver primero lo importante.', resources: ['Conjunto de datos de ejemplo'] },
      { id: 'sql-2-3', title: 'Práctica: filtros con datos de ejemplo', kind: 'text', durationMin: 15, description: 'Ejercicio guiado sobre pedidos de una empresa ficticia.', resources: ['Hoja de ejercicios 2'] },
    ],
  },
  {
    id: 'sql-3',
    courseSlug: 'sql-para-analisis-de-datos',
    title: 'Agrupar y resumir',
    lessons: [
      { id: 'sql-3-1', title: 'GROUP BY sin errores', kind: 'video', durationMin: 12, description: 'Agrupar por categorías y reconocer los fallos más comunes.', resources: ['Chuleta de agrupaciones'] },
      { id: 'sql-3-2', title: 'Funciones de agregación', kind: 'video', durationMin: 10, description: 'COUNT, SUM, AVG, MIN y MAX aplicadas a un caso real.', resources: ['Conjunto de datos de ejemplo'] },
      { id: 'sql-3-3', title: 'Filtrar grupos con HAVING', kind: 'text', durationMin: 8, description: 'Cuándo usar HAVING en lugar de WHERE.', resources: ['Hoja de ejercicios 3'] },
    ],
  },
  {
    id: 'sql-4',
    courseSlug: 'sql-para-analisis-de-datos',
    title: 'Unir tablas',
    lessons: [
      { id: 'sql-4-1', title: 'INNER JOIN', kind: 'video', durationMin: 14, description: 'Unir dos tablas por una clave y comprobar que no pierdes filas.', resources: ['Diagrama de uniones'] },
      { id: 'sql-4-2', title: 'LEFT JOIN y valores vacíos', kind: 'video', durationMin: 13, description: 'Mantener filas sin pareja y tratar los valores vacíos.', resources: ['Hoja de ejercicios 4'] },
    ],
  },
  {
    id: 'sql-5',
    courseSlug: 'sql-para-analisis-de-datos',
    title: 'Proyecto final',
    lessons: [
      { id: 'sql-5-1', title: 'Planteamiento del proyecto', kind: 'text', durationMin: 10, description: 'Elige una pregunta de negocio y el conjunto de datos para responderla.', resources: ['Plantilla de proyecto'] },
      { id: 'sql-5-2', title: 'Entrega y revisión', kind: 'text', durationMin: 10, description: 'Qué incluir en la entrega y cómo se revisa.', resources: ['Criterios de evaluación'] },
    ],
  },
  {
    id: 'viz-1',
    courseSlug: 'visualizacion-de-datos',
    title: 'Qué quieres contar',
    lessons: [
      { id: 'viz-1-1', title: 'La pregunta antes del gráfico', kind: 'video', durationMin: 9, description: 'Define qué quieres decir antes de elegir cómo dibujarlo.', resources: ['Plantilla de pregunta'] },
      { id: 'viz-1-2', title: 'Elegir la variable adecuada', kind: 'text', durationMin: 8, description: 'Qué datos mostrar y cuáles dejar fuera.', resources: ['Conjunto de datos de ejemplo'] },
    ],
  },
  {
    id: 'viz-2',
    courseSlug: 'visualizacion-de-datos',
    title: 'Tipos de gráfico',
    lessons: [
      { id: 'viz-2-1', title: 'Barras, líneas y dispersión', kind: 'video', durationMin: 12, description: 'Qué pregunta responde cada gráfico básico.', resources: ['Guía de gráficos'] },
      { id: 'viz-2-2', title: 'Cuándo no usar un gráfico circular', kind: 'text', durationMin: 10, description: 'Los casos en que el gráfico circular confunde.', resources: ['Ejemplos comparados'] },
    ],
  },
  {
    id: 'viz-3',
    courseSlug: 'visualizacion-de-datos',
    title: 'Presentar resultados',
    lessons: [
      { id: 'viz-3-1', title: 'Títulos y anotaciones', kind: 'video', durationMin: 9, description: 'Cómo guiar la lectura con títulos y notas en el gráfico.', resources: ['Lista de revisión'] },
      { id: 'viz-3-2', title: 'Presentar un resultado en una página', kind: 'text', durationMin: 11, description: 'Resumir el hallazgo, el gráfico y la decisión en una sola página.', resources: ['Plantilla de una página'] },
    ],
  },
];
