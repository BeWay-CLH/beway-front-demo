import type { MessageThreadRecord } from '@/lib/models/messages';

/* Datos ficticios: bandeja de mensajes de ejemplo. Los interlocutores son representantes inventados ("(ejemplo)") de empresas
   y del equipo CLH; no existen en el directorio real. Solo la persona dueña de la conversación la ve (ownerUserId).
   Marcos Gil no tiene ninguna, para probar la bandeja vacía. TODO(seed): sustituir por mensajes reales cuando exista el backend. */

export const messageRecords: MessageThreadRecord[] = [
  {
    id: 'thr-datalia-challenge',
    ownerUserId: 'usr-lucia-martin',
    counterpart: { name: 'Lorena Vidal (ejemplo)', org: 'Datalia' },
    subject: 'Tu propuesta para el challenge de datos',
    unread: true,
    messages: [
      {
        id: 'msg-datalia-1',
        mine: false,
        body: 'Hola, Lucía. Hemos visto tu registro en el challenge de limpieza de datos. Si tienes alguna duda sobre el briefing, escríbenos por aquí.',
        sentAt: '2026-11-24',
      },
      {
        id: 'msg-datalia-2',
        mine: false,
        body: 'Además, si quieres, podemos revisar juntos el enfoque antes de que envíes la propuesta. Sin compromiso.',
        sentAt: '2026-11-25',
      },
    ],
  },
  {
    id: 'thr-clh-encuesta',
    ownerUserId: 'usr-lucia-martin',
    counterpart: { name: 'Equipo CLH (ejemplo)', org: 'CLH' },
    subject: 'Gracias por tu encuesta',
    unread: false,
    messages: [
      {
        id: 'msg-clh-1',
        mine: false,
        body: 'Gracias por contestar la encuesta sobre tu primer paso profesional. Tus respuestas nos ayudan a elegir qué programas pedimos a las empresas.',
        sentAt: '2026-11-20',
      },
      {
        id: 'msg-clh-2',
        mine: true,
        body: 'Gracias a vosotros. ¿Cuándo sabré qué programas se han elegido?',
        sentAt: '2026-11-21',
      },
      {
        id: 'msg-clh-3',
        mine: false,
        body: 'Lo publicaremos en la sección de encuestas cuando cierre la fase de lectura. Te avisaremos desde tu panel.',
        sentAt: '2026-11-22',
      },
    ],
  },
  {
    id: 'thr-metrovia-miniproyecto',
    ownerUserId: 'usr-lucia-martin',
    counterpart: { name: 'Javier Mora (ejemplo)', org: 'Metrovía' },
    subject: 'Dudas sobre el miniproyecto de movilidad',
    unread: false,
    messages: [
      {
        id: 'msg-metrovia-1',
        mine: true,
        body: '¿Los datos de frecuencia cubren todo el año o solo un trimestre?',
        sentAt: '2026-11-15',
      },
      {
        id: 'msg-metrovia-2',
        mine: false,
        body: 'Cubren un trimestre de ejemplo. Úsalo como punto de partida y di en tu propuesta qué limitación tiene.',
        sentAt: '2026-11-16',
      },
    ],
  },
];
