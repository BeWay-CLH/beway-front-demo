/* Test del panel (fase 06): los eventos de "Próximos eventos" son de hoy en adelante y van en orden. Ejecutar desde la raíz:
   node --experimental-strip-types lib/services/dashboard.test.ts
   Mismo resolver que lib/services/challenges.test.ts.
   shortcut: no se puede inyectar otra fecha en el fixture, así que la prueba compara con la fecha de hoy; no cuenta eventos. */
import assert from 'node:assert/strict';
import { register } from 'node:module';

const root = new URL('../../', import.meta.url).href;
const resolver = `
const ROOT = ${JSON.stringify(root)};
export async function resolve(specifier, context, nextResolve) {
  const target = specifier.startsWith('@/') ? ROOT + specifier.slice(2) : specifier;
  try {
    return await nextResolve(target, context);
  } catch (error) {
    if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    return nextResolve(target + '.ts', context);
  }
}`;
register(`data:text/javascript,${encodeURIComponent(resolver)}`);

const { getEvents } = await import('./dashboard');

const today = new Date().toISOString().slice(0, 10);
const events = await getEvents(10);
assert.ok(events.every((e) => e.date >= today), 'ningún evento pasado');
assert.deepEqual([...events].sort((a, b) => a.date.localeCompare(b.date)), events, 'en orden de fecha');
assert.ok((await getEvents(1)).length <= 1, 'respeta el límite');
console.log('dashboard.test.ts: ok');
