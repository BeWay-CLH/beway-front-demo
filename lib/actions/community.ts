'use server';

import type { Simulated } from '@/lib/models/common';
import { requireSession } from '@/lib/session';
import { getCommunityThread } from '@/lib/services/community';

const MAX_LENGTH = 2000;

/* Responder a una conversación (BE-052). Valida lo que llega del navegador y siempre devuelve una simulación en la demo (DEC-006):
   la respuesta solo vive en el navegador de la sesión (DEC-066). */
export async function replyToTopic(slug: string, body: string): Promise<Simulated> {
  await requireSession();
  const text = body.trim();
  if (!text) throw new Error('Falta la respuesta');
  if (text.length > MAX_LENGTH) throw new Error('La respuesta es demasiado larga');
  if (!(await getCommunityThread(slug))) throw new Error('Conversación no encontrada');
  return { simulated: true };
}

/* Denunciar una conversación o una respuesta del ejemplo (BE-053). Simulación: no llega a ningún equipo de moderación (DEC-068).
   El objetivo tiene que existir en la conversación; las respuestas de la propia sesión no se denuncian. */
export async function reportContent(slug: string, targetId: string): Promise<Simulated> {
  await requireSession();
  if (!targetId) throw new Error('Falta el contenido a denunciar');
  const thread = await getCommunityThread(slug);
  if (!thread) throw new Error('Conversación no encontrada');
  if (targetId !== thread.id && !thread.replies.some((r) => r.id === targetId)) throw new Error('Contenido no encontrado');
  return { simulated: true };
}
