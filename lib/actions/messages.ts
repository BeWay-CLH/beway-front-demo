'use server';

import type { Simulated } from '@/lib/models/common';
import { requireSession } from '@/lib/session';
import { getMessageThread } from '@/lib/services/messages';

const MAX_LENGTH = 2000;

/* Enviar un mensaje (BE-055). Solo en una conversación de la propia persona (DEC-067) y siempre simulado (DEC-006):
   el mensaje no sale del navegador. Sin adjuntos en la demo. */
export async function sendMessage(threadId: string, body: string): Promise<Simulated> {
  const session = await requireSession();
  const text = body.trim();
  if (!text) throw new Error('Falta el mensaje');
  if (text.length > MAX_LENGTH) throw new Error('El mensaje es demasiado largo');
  if (!(await getMessageThread(threadId, session.userId))) throw new Error('Conversación no encontrada');
  return { simulated: true };
}
