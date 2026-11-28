'use client';

import { useStored, writeStored } from '@/components/demo-store';

/* Bloques del aula marcados en esta sesión del navegador (BE-028). Por cuenta y por curso, solo en sessionStorage: nada
   llega al servidor (DEC-006). Al cerrar la pestaña el progreso vuelve al que dice el servidor. */

export const lessonsKey = (userId: string) => `beway-demo-lessons:${userId}`;

/* Bloques marcados en la sesión, por slug de curso. Vacío en servidor y en la primera pintura. */
export function useDoneLessons(userId: string): Record<string, string[]> {
  return useStored<Record<string, string[]>>(lessonsKey(userId)) ?? {};
}

/* Guarda los bloques marcados de un curso y conserva los de los demás. */
export function saveDoneLessons(userId: string, all: Record<string, string[]>, courseSlug: string, lessonIds: string[]) {
  writeStored(lessonsKey(userId), { ...all, [courseSlug]: lessonIds });
}
