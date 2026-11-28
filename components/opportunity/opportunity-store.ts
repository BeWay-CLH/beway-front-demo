'use client';

import { parseStored, readStored, useStored, writeStored } from '@/components/demo-store';

/* Estado simulado de oportunidades en esta sesión del navegador: guardadas, candidaturas simuladas y el borrador de la
   candidatura. Todo vive en sessionStorage y nada llega a un servidor (DEC-006). Sin almacenamiento la pantalla funciona,
   solo que no recuerda. */

const savedKey = (userId: string) => `beway-demo-opportunities-saved:${userId}`;
const sentKey = (userId: string) => `beway-demo-applications-sent:${userId}`;
const draftKey = (userId: string, slug: string) => `beway-demo-application-draft:${userId}:${slug}`;

export type ApplicationDraft = { motivation: string; portfolio: string };

/* Slugs guardados en esta sesión (DEC-052). */
export function useSavedSlugs(userId: string): string[] {
  return useStored<string[]>(savedKey(userId)) ?? [];
}

/* Slugs con candidatura simulada en esta sesión (DEC-053). */
export function useAppliedSlugs(userId: string): string[] {
  return useStored<string[]>(sentKey(userId)) ?? [];
}

export function toggleSaved(userId: string, slug: string, saved: boolean) {
  const current = parseStored<string[]>(readStored(savedKey(userId))) ?? [];
  const rest = current.filter((s) => s !== slug);
  writeStored(savedKey(userId), saved ? [...rest, slug] : rest);
}

/* Marca la oportunidad como candidatura simulada y borra el borrador: ya no hay nada que completar. */
export function markApplied(userId: string, slug: string) {
  const current = parseStored<string[]>(readStored(sentKey(userId))) ?? [];
  writeStored(sentKey(userId), [...current.filter((s) => s !== slug), slug]);
  writeStored(draftKey(userId, slug), null);
}

export function readDraft(userId: string, slug: string): ApplicationDraft | undefined {
  return parseStored<ApplicationDraft>(readStored(draftKey(userId, slug)));
}

/* `null` borra el borrador. */
export function writeDraft(userId: string, slug: string, draft: ApplicationDraft | null) {
  writeStored(draftKey(userId, slug), draft);
}
