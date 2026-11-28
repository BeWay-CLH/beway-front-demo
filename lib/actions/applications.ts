'use server';

import { APPLICATION_LIMITS, isHttpUrl, type ApplicationInputVM } from '@/lib/models/opportunity';
import { requireSession } from '@/lib/session';
import { getOpportunityBySlug, submitApplication } from '@/lib/services/opportunities';

/* Enviar la candidatura. Valida lo que llega del navegador (oportunidad, motivación, portfolio y casilla de autoría) y siempre
   devuelve una simulación en la demo (DEC-006). La interfaz ya impide enviar sin ello; esto es la última barrera. */
export async function submitApplicationForm(slug: string, input: ApplicationInputVM) {
  const session = await requireSession();
  if (!(await getOpportunityBySlug(slug))) throw new Error('Oportunidad no encontrada');
  const motivation = input.motivation.trim();
  if (!motivation) throw new Error('Falta la motivación');
  if (motivation.length > APPLICATION_LIMITS.motivation) throw new Error('La motivación es demasiado larga');
  if (input.portfolio && (input.portfolio.length > APPLICATION_LIMITS.portfolio || !isHttpUrl(input.portfolio))) {
    throw new Error('El portfolio no es un enlace válido');
  }
  if (input.confirmed !== true) throw new Error('Falta la confirmación de autoría');
  return submitApplication(session.userId, slug, input);
}
