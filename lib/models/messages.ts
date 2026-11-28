/* View Models de mensajes (BE-054, BE-055). Cada persona ve solo sus conversaciones: el servicio filtra por el userId de la sesión (DEC-067). */

export type MessageCounterpartVM = { name: string; org: string };

export type MessageVM = { id: string; mine: boolean; body: string; sentAt: string };

/* Fila de la bandeja. `preview` es el último mensaje; `unread` marca las conversaciones con novedades. */
export type MessageThreadVM = {
  id: string;
  counterpart: MessageCounterpartVM;
  subject: string;
  preview: string;
  updatedAt: string;
  unread: boolean;
};

export type MessageThreadDetailVM = MessageThreadVM & { messages: MessageVM[] };

/* Registro del fixture: incluye a quién pertenece la conversación. Los mensajes que escribe la persona en esta sesión viven en el navegador. */
export type MessageThreadRecord = Omit<MessageThreadVM, 'preview' | 'updatedAt'> & {
  ownerUserId: string;
  messages: MessageVM[];
};
