import type { ChallengeRecord } from '@/lib/models/challenge';

/* Datos ficticios: challenges y miniproyectos de ejemplo (fichas 16-20). La demo lo rotula como "Ejemplo".
   TODO(seed): sustituir por el catálogo real cuando exista el backend. Sin cifras de participación ni premios.
   Estados que cubre, para probar la pantalla:
   - Challenges abiertos, próximos (sin plazo: "Según convocatoria") y cerrados.
   - Lucía tiene un borrador en metrovia, una propuesta enviada en datalia y un miniproyecto empezado.
   - Marcos no tiene ninguna participación: prueba el estado "Sin empezar".
   Empresas de data/fixtures/companies.ts; CLH no publica challenges en esta semilla. */

export const challengeRecords: ChallengeRecord[] = [
  {
    id: 'chl-metrovia-rutas',
    slug: 'rutas-de-flota-urbana',
    kind: 'challenge',
    companyId: 'cmp-metrovia',
    title: 'Optimiza las rutas de una flota urbana',
    summary: 'Cómo reducir esperas en paradas sin añadir autobuses a la flota.',
    status: 'open',
    format: 'Equipo de 2 a 4 personas',
    deadline: '2027-01-30',
    startingPoint:
      'Metrovía reparte sus autobuses en líneas con horarios que cambian según la demanda. En hora punta, algunas paradas esperan más de lo previsto y otras van casi vacías. Te pedimos una forma de repartir los trayectos con los datos que ya tenemos.',
    deliverables: [
      'Un análisis de las esperas por parada y franja horaria.',
      'Una propuesta de reparto de trayectos con su justificación.',
      'Un resumen de dos páginas para el equipo de operaciones.',
    ],
    review: 'Un jurado de Metrovía valora la claridad del problema, lo bien fundada que está la propuesta y si se puede aplicar en una línea real.',
    participationByUser: { 'usr-lucia-martin': 'draft' },
    proposalByUser: {
      'usr-lucia-martin': {
        title: 'Reparto por franjas para las líneas con más espera',
        problem:
          'En hora punta, las paradas del centro esperan más de lo previsto y algunas líneas de la periferia van casi vacías. Los datos de validación ya muestran el patrón, pero nadie lo cruza con los horarios.',
        proposal:
          'Cruzar la validación de viajes con los horarios por franja y mover dos trayectos de la periferia al centro en hora punta. Medir la espera media por parada dos semanas antes y después.',
        workUrl: '',
        authorship: false,
      },
    },
  },
  {
    id: 'chl-cargo-demanda',
    slug: 'prediccion-de-demanda-en-almacen',
    kind: 'challenge',
    companyId: 'cmp-cargo-norte',
    title: 'Anticipa la demanda de un almacén',
    summary: 'Un modelo sencillo que sugiera cuánto stock preparar cada semana.',
    status: 'open',
    format: 'Individual',
    deadline: '2027-02-15',
    startingPoint:
      'Cargo Norte gestiona varios almacenes con picos de pedidos muy distintos según la semana. Hoy el stock se prepara a ojo. Queremos ver si un método sencillo mejora esa decisión.',
    deliverables: [
      'Una explicación del método elegido y de sus límites.',
      'Una previsión para las cuatro semanas siguientes con los datos de ejemplo.',
      'Una recomendación de stock mínimo por producto.',
    ],
    review: 'Se revisa si el método se entiende, si se puede repetir con otros datos y si la recomendación cabe en la operación diaria.',
  },
  {
    id: 'chl-datalia-consultas',
    slug: 'asistente-de-consultas-internas',
    kind: 'challenge',
    companyId: 'cmp-datalia',
    title: 'Diseña un asistente para consultas internas',
    summary: 'Qué preguntas responder primero y cómo saber si la respuesta es fiable.',
    status: 'open',
    format: 'Equipo de 2 a 3 personas',
    deadline: '2027-01-20',
    startingPoint:
      'Datalia recibe cada semana las mismas preguntas sobre sus datos internos. Quiere probar un asistente que responda con fuentes, pero no sabe por dónde empezar ni cómo medir si acierta.',
    deliverables: [
      'Una lista priorizada de cinco preguntas frecuentes y sus fuentes.',
      'Un diseño de la respuesta, con la forma de citar y de decir «no lo sé».',
      'Un plan de pruebas con criterios de aceptación.',
    ],
    review: 'Se valora que la propuesta distinga lo que el asistente debe responder de lo que debe derivar, y que las pruebas sean concretas.',
    participationByUser: { 'usr-lucia-martin': 'submitted' },
    proposalByUser: {
      'usr-lucia-martin': {
        title: 'Asistente con fuentes y criterio para derivar',
        problem:
          'Las mismas preguntas llegan cada semana por correo y chat. Cada respuesta depende de quien la conteste, así que no hay forma de comprobar si es correcta.',
        proposal:
          'Responder solo con documentos internos citados y derivar a una persona, con el motivo, cuando la fuente no alcance. Probar con cincuenta preguntas reales y medir cuántas se responden con una cita correcta.',
        workUrl: '',
        authorship: true,
      },
    },
  },
  {
    id: 'chl-nexora-recarga',
    slug: 'mapa-de-recarga-en-poligonos',
    kind: 'challenge',
    companyId: 'cmp-nexora',
    title: 'Ubica nuevos puntos de recarga en polígonos industriales',
    summary: 'Dónde instalar recarga para vehículos de empresa sin saturar la red.',
    status: 'soon',
    format: 'Equipo de 2 a 4 personas',
    deadline: null,
    startingPoint:
      'Nexora quiere ampliar la recarga para flotas de empresa en polígonos industriales. Necesita priorizar zonas con demanda real y con capacidad disponible en la red eléctrica.',
    deliverables: [
      'Un criterio para priorizar polígonos con datos abiertos.',
      'Un mapa o tabla con las tres zonas que propondrías primero.',
      'Una nota sobre riesgos de capacidad.',
    ],
    review: 'Se revisa el criterio de priorización y lo bien argumentadas que están las zonas elegidas.',
  },
  {
    id: 'chl-kairos-formacion',
    slug: 'modulo-de-formacion-breve',
    kind: 'challenge',
    companyId: 'cmp-kairos',
    title: 'Diseña un módulo de formación de una semana',
    summary: 'Un módulo corto que enseñe a leer un informe sin ser especialista.',
    status: 'open',
    format: 'Individual',
    deadline: '2027-03-01',
    startingPoint:
      'Kairos Edu quiere un módulo breve para personas que deben leer informes técnicos en su trabajo y no lo han hecho nunca. Debe caber en una semana con poco tiempo diario.',
    deliverables: [
      'El temario con objetivos por sesión.',
      'Una actividad práctica con un informe de ejemplo.',
      'Una forma sencilla de comprobar qué ha aprendido la persona.',
    ],
    review: 'Se valora que el módulo sea realista en tiempo y que la actividad se pueda corregir sin ayuda extra.',
  },
  {
    id: 'chl-vialink-trafico',
    slug: 'paneles-de-trafico-para-conductores',
    kind: 'challenge',
    companyId: 'cmp-vialink',
    title: 'Simplifica los paneles de tráfico para conductores',
    summary: 'Qué información mostrar en un panel de carretera para que se lea en dos segundos.',
    status: 'closed',
    format: 'Equipo de 2 a 3 personas',
    deadline: '2026-10-31',
    startingPoint:
      'Vialink mantiene paneles en carretera con mensajes que se leen mal a velocidad. Quiere ver propuestas que reduzcan el texto sin perder el aviso.',
    deliverables: [
      'Tres mensajes reescritos con su versión corta.',
      'Un criterio de prueba para medir la lectura.',
    ],
    review: 'Se revisa la claridad de los mensajes y si el criterio de prueba se puede aplicar en carretera.',
  },
  {
    id: 'chl-sunbeam-autoconsumo',
    slug: 'balance-de-autoconsumo',
    kind: 'challenge',
    companyId: 'cmp-sunbeam',
    title: 'Calcula el balance de una instalación de autoconsumo',
    summary: 'Cuánta energía se aprovecha y cuánta se vierte en un día de referencia.',
    status: 'open',
    format: 'Individual',
    deadline: '2027-02-01',
    startingPoint:
      'Sunbeam acompaña a comunidades de vecinos que quieren instalar autoconsumo. Antes de presentar una propuesta, necesita un cálculo claro del balance diario con datos de ejemplo.',
    deliverables: [
      'Un cálculo del balance para un día de referencia de cada estación.',
      'Un gráfico de consumo y producción por hora.',
      'Tres conclusiones para presentar a la comunidad.',
    ],
    review: 'Se revisa que el cálculo sea correcto, que las hipótesis estén escritas y que las conclusiones se entiendan sin el cálculo.',
  },
  {
    id: 'chl-orbital-sensores',
    slug: 'mantenimiento-predictivo-de-sensores',
    kind: 'challenge',
    companyId: 'cmp-orbital',
    title: 'Detecta fallos antes de que ocurran en sensores',
    summary: 'Qué señales de un sensor avisan de un fallo con días de antelación.',
    status: 'soon',
    format: 'Individual',
    deadline: null,
    startingPoint:
      'Orbital Labs tiene sensores en campo que fallan sin aviso. Quiere saber si las lecturas previas permiten anticipar esos fallos con un método sencillo.',
    deliverables: [
      'Un análisis de las lecturas de un sensor antes de un fallo de ejemplo.',
      'Una regla de aviso con su tasa de falsos positivos.',
    ],
    review: 'Se valora que la regla sea explicable y que los falsos avisos se midan y se expliquen.',
  },
  {
    id: 'chl-metrovia-viajes',
    slug: 'limpieza-de-datos-de-viajes',
    kind: 'miniproject',
    companyId: 'cmp-metrovia',
    title: 'Limpia un conjunto de datos de viajes',
    summary: 'Detecta registros duplicados y valores imposibles antes de analizar nada.',
    status: 'open',
    format: 'Práctica individual',
    deadline: null,
    startingPoint:
      'Te damos un archivo de viajes de ejemplo con errores habituales: fechas mal escritas, duplicados y paradas sin nombre. Antes de cualquier análisis hay que dejarlo limpio y dejar constancia de lo que cambiaste.',
    deliverables: [
      'El conjunto limpio en formato tabla.',
      'Un registro de cada cambio con su motivo.',
    ],
    review: 'Se revisa que los cambios estén justificados y que el resultado no pierda registros válidos.',
  },
  {
    id: 'chl-cargo-cadena',
    slug: 'diagrama-de-cadena-de-suministro',
    kind: 'miniproject',
    companyId: 'cmp-cargo-norte',
    title: 'Dibuja la cadena de suministro de un producto',
    summary: 'Desde el proveedor hasta la entrega, con sus tiempos y puntos de riesgo.',
    status: 'open',
    format: 'Práctica individual',
    deadline: null,
    startingPoint:
      'Con la ficha de un producto de ejemplo, traza cada etapa desde el proveedor hasta el cliente, con el tiempo que tarda y dónde puede fallar.',
    deliverables: [
      'Un diagrama con las etapas y sus tiempos.',
      'Una lista de tres riesgos con su forma de mitigarlos.',
    ],
    review: 'Se revisa que el diagrama sea completo y que los riesgos se deriven de las etapas.',
  },
  {
    id: 'chl-sunbeam-informe',
    slug: 'resumen-de-un-informe-energetico',
    kind: 'miniproject',
    companyId: 'cmp-sunbeam',
    title: 'Resume un informe energético en una página',
    summary: 'Lo esencial de un informe largo para alguien que no es técnico.',
    status: 'open',
    format: 'Práctica individual',
    deadline: null,
    startingPoint:
      'Un informe de ejemplo de cuarenta páginas sobre consumo en edificios. Hay que extraer lo que cambia una decisión y dejarlo en una sola página.',
    deliverables: [
      'Un resumen de una página con tres cifras clave.',
      'Una frase que explique la decisión que se puede tomar.',
    ],
    review: 'Se revisa que las cifras sean correctas y que el resumen se entienda sin leer el informe.',
    participationByUser: { 'usr-lucia-martin': 'draft' },
  },
  {
    id: 'chl-kairos-accesibilidad',
    slug: 'guia-de-accesibilidad-de-una-web',
    kind: 'miniproject',
    companyId: 'cmp-kairos',
    title: 'Revisa la accesibilidad de una página de curso',
    summary: 'Encuentra los problemas más frecuentes que impiden seguir un curso.',
    status: 'soon',
    format: 'Práctica individual',
    deadline: null,
    startingPoint:
      'Una página de curso de ejemplo tiene textos sin contraste suficiente, imágenes sin descripción y botones sin nombre. Toca encontrarlos y explicar cómo arreglarlos.',
    deliverables: [
      'Una lista de problemas con su lugar en la página.',
      'Una propuesta de arreglo para cada uno.',
    ],
    review: 'Se revisa que cada problema esté localizado y que el arreglo sea concreto.',
  },
  {
    id: 'chl-datalia-tablero',
    slug: 'tablero-de-indicadores-de-un-curso',
    kind: 'miniproject',
    companyId: 'cmp-datalia',
    title: 'Monta un tablero de indicadores de un curso',
    summary: 'Tres indicadores que de verdad digan si el curso funciona.',
    status: 'open',
    format: 'Práctica individual',
    deadline: null,
    startingPoint:
      'Con los datos de un curso de ejemplo, elige tres indicadores y muéstralos en un tablero sencillo. Cada indicador debe tener una pregunta que responde.',
    deliverables: [
      'Tres indicadores, cada uno con su pregunta.',
      'Un tablero sencillo con los datos de ejemplo.',
    ],
    review: 'Se valora que cada indicador responda a una pregunta real y que el tablero se lea sin explicación.',
  },
  {
    id: 'chl-vialink-ruta',
    slug: 'ficha-de-ruta-para-un-barrio',
    kind: 'miniproject',
    companyId: 'cmp-vialink',
    title: 'Diseña una ficha de ruta para un barrio',
    summary: 'Una ficha de una página con las líneas, paradas y tiempos de un barrio.',
    status: 'closed',
    format: 'Práctica individual',
    deadline: null,
    startingPoint:
      'A partir de un mapa de ejemplo, prepara una ficha que una persona vecina pueda leer en el móvil para elegir ruta.',
    deliverables: [
      'Una ficha de una página, legible en pantalla pequeña.',
    ],
    review: 'Se revisa la claridad de la ficha y que funcione en móvil.',
  },
];
