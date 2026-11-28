import type { CommunityTopicRecord } from '@/lib/models/community';

/* Datos ficticios: conversaciones, autores y respuestas de la comunidad. La demo lo rotula como "Datos de ejemplo".
   Los nombres llevan "(ejemplo)" para que nadie los lea como personas reales. Empresas por id (data/fixtures/companies.ts).
   TODO(seed): sustituir por las conversaciones reales cuando exista la comunidad en el backend. */

export const communityRecords: CommunityTopicRecord[] = [
  {
    id: 'top-datalia-limpieza',
    slug: 'datalia-limpieza-de-datos',
    title: '¿Cómo enfocáis la limpieza de datos en el challenge?',
    excerpt: 'Antes de modelar, ¿qué revisáis primero? Me interesa saber cuánto tiempo le dais a cada paso.',
    body: 'Estoy preparando el challenge de Datalia y no sé cuánto tiempo dedicar a la limpieza frente al análisis. ¿Qué hacéis primero y qué errores habéis visto más a menudo?',
    category: 'Datos',
    companyId: 'cmp-datalia',
    author: 'Carmen O. (ejemplo)',
    createdAt: '2026-11-22',
    replies: [
      {
        id: 'rep-datalia-1',
        author: 'Pablo R. (ejemplo)',
        body: 'Yo empiezo por contar nulos y duplicados por columna. Con eso ya sabes si el resto del trabajo es razonable.',
        createdAt: '2026-11-22',
      },
      {
        id: 'rep-datalia-2',
        author: 'Lorena V. (ejemplo)',
        body: 'Cuidado con las fechas en formatos mixtos. Me costó un día entero darme cuenta.',
        createdAt: '2026-11-23',
      },
      {
        id: 'rep-datalia-3',
        author: 'Miguel D. (ejemplo)',
        body: 'Documenta cada decisión de limpieza. El briefing lo valora más que la cifra final.',
        createdAt: '2026-11-24',
      },
    ],
  },
  {
    id: 'top-metrovia-hora-punta',
    slug: 'metrovia-datos-para-hora-punta',
    title: 'Qué datos usaríais para reducir esperas en hora punta',
    excerpt: 'Con los datos que da Metrovía, ¿qué variable os parece más útil para empezar?',
    body: 'El miniproyecto de Metrovía habla de esperas en hora punta. Si solo pudierais elegir dos variables para empezar, ¿cuáles serían y por qué?',
    category: 'Movilidad',
    companyId: 'cmp-metrovia',
    author: 'Sofía T. (ejemplo)',
    createdAt: '2026-11-20',
    replies: [
      {
        id: 'rep-metrovia-1',
        author: 'Javier M. (ejemplo)',
        body: 'Hora de llegada y frecuencia de paso. Con esas dos ya puedes ver dónde se acumula la gente.',
        createdAt: '2026-11-20',
      },
      {
        id: 'rep-metrovia-2',
        author: 'Carmen O. (ejemplo)',
        body: 'Yo añadiría el día de la semana. Los lunes y los viernes se comportan muy distinto.',
        createdAt: '2026-11-21',
      },
    ],
  },
  {
    id: 'top-cargo-norte-rutas',
    slug: 'cargo-norte-rutas-y-costes',
    title: 'Rutas y costes: ¿por dónde empezar un miniproyecto?',
    excerpt: 'Tengo muchas rutas posibles y no sé cuál priorizar. ¿Algún consejo para acotar?',
    body: 'El miniproyecto de Cargo Norte pide comparar rutas y costes. Me sobra variedad de opciones. ¿Cómo acotáis antes de poneros a calcular?',
    category: 'Logística',
    companyId: 'cmp-cargo-norte',
    author: 'Rubén P. (ejemplo)',
    createdAt: '2026-11-12',
    replies: [
      {
        id: 'rep-cargo-1',
        author: 'Lorena V. (ejemplo)',
        body: 'Elige tres rutas y compáralas con el mismo criterio. Después, si te sobra tiempo, amplía.',
        createdAt: '2026-11-13',
      },
    ],
  },
  {
    id: 'top-clh-primer-empleo',
    slug: 'consejos-para-tu-primer-empleo',
    title: 'Consejos para tu primer empleo que nadie te cuenta',
    excerpt: 'Lo que aprendisteis al dar el primer paso, sin el discurso de siempre.',
    body: 'Cuéntanos qué te habría servido saber antes de tu primer empleo. Solo consejos concretos, de los que se aplican la semana siguiente.',
    category: 'Empleo',
    companyId: 'cmp-clh',
    author: 'Ana B. (ejemplo)',
    createdAt: '2026-11-09',
    replies: [
      {
        id: 'rep-clh-1',
        author: 'Pablo R. (ejemplo)',
        body: 'Pregunta siempre qué se espera de ti en los primeros 30 días. Evita muchos malentendidos.',
        createdAt: '2026-11-10',
      },
      {
        id: 'rep-clh-2',
        author: 'Sofía T. (ejemplo)',
        body: 'Guarda evidencias de lo que haces: capturas, enlaces, resultados. Te servirán en la entrevista.',
        createdAt: '2026-11-11',
      },
    ],
  },
  {
    id: 'top-encuestas-cambian-algo',
    slug: 'las-encuestas-cambian-algo',
    title: '¿Las encuestas cambian algo de verdad?',
    excerpt: 'Respondo, pero no sé si las empresas lo leen. ¿Alguien ha visto un cambio concreto?',
    body: 'Hemos respondido varias encuestas. ¿Alguien ha visto que una empresa cambie un programa gracias a las respuestas?',
    category: 'Encuestas',
    author: 'Hugo L. (ejemplo)',
    createdAt: '2026-11-05',
    replies: [],
  },
  {
    id: 'top-estudiar-y-trabajar',
    slug: 'estudiar-y-trabajar-a-la-vez',
    title: 'Estudiar y trabajar a la vez: ¿cómo lo organizáis?',
    excerpt: 'Con horario de tarde y un curso a distancia, ¿qué rutina os funciona?',
    body: 'Estoy haciendo una certificación y trabajo por las mañanas. Me gustaría saber cómo repartís el tiempo sin agotaros.',
    category: 'Estudio',
    author: 'Elena S. (ejemplo)',
    createdAt: '2026-10-28',
    replies: [
      {
        id: 'rep-estudio-1',
        author: 'Hugo L. (ejemplo)',
        body: 'Bloques cortos de 40 minutos, cada día. Mejor que un sábado entero que nunca llega.',
        createdAt: '2026-10-29',
      },
      {
        id: 'rep-estudio-2',
        author: 'Ana B. (ejemplo)',
        body: 'Avisa a tu entorno de tus horas de estudio. Así no te interrumpen en el bloque.',
        createdAt: '2026-10-30',
      },
      {
        id: 'rep-estudio-3',
        author: 'Carmen O. (ejemplo)',
        body: 'Empieza por una lección al día aunque parezca poco. La constancia es lo que cuenta.',
        createdAt: '2026-11-02',
      },
    ],
  },
];
