import { messageRecords } from '@/data/fixtures/messages';
import type { MessageThreadDetailVM, MessageThreadRecord, MessageThreadVM } from '@/lib/models/messages';

/* Única puerta a los mensajes. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4).
   Solo devuelve conversaciones de la persona de la sesión (DEC-067): cualquier otro id es como si no existiera. */

const toRow = (r: MessageThreadRecord): MessageThreadVM => {
  const last = r.messages.at(-1);
  return {
    id: r.id,
    counterpart: r.counterpart,
    subject: r.subject,
    unread: r.unread,
    preview: last?.body ?? '',
    updatedAt: last?.sentAt ?? '',
  };
};

/* Bandeja (BE-054): la más reciente primero. */
export async function getMessageThreads(userId: string): Promise<MessageThreadVM[]> {
  return messageRecords
    .filter((r) => r.ownerUserId === userId)
    .map(toRow)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/* Una conversación de la persona (BE-054). `null` = no existe o no es suya → notFound(). */
export async function getMessageThread(id: string, userId: string): Promise<MessageThreadDetailVM | null> {
  const r = messageRecords.find((m) => m.id === id && m.ownerUserId === userId);
  if (!r) return null;
  return { ...toRow(r), messages: r.messages };
}
