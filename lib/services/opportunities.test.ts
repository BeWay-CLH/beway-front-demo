/* Test del servicio de oportunidades (Task 07.1). Ejecutar desde la raíz del proyecto:
   node --experimental-strip-types lib/services/opportunities.test.ts
   Mismo resolver que challenges.test.ts: traduce "@/" y los imports sin extensión; no hay runner ni dependencias.
   shortcut: sin el resolver de abajo Node no encuentra los módulos del servicio; quitarlo si el proyecto añade un runner. */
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

const { getOpportunities, getOpportunityBySlug, getOpportunitiesByCompany } = await import('./opportunities');
const { isHttpUrl } = await import('@/lib/models/opportunity');

const all = await getOpportunities();
assert.equal(all.length, 10, 'catálogo: una oportunidad por empresa publicada');
assert.deepEqual(
  all.map((o) => o.closesAt),
  [...all.map((o) => o.closesAt)].sort(),
  'orden: quien cierra antes',
);

const metrovia = await getOpportunitiesByCompany('metrovia');
assert.ok(metrovia.length > 0 && metrovia.every((o) => o.company.slug === 'metrovia'), 'filtro por empresa');

assert.ok((await getOpportunities({ modality: 'remoto' })).every((o) => o.modality === 'remoto'), 'filtro por modalidad');
assert.ok((await getOpportunities({ type: 'practicas' })).every((o) => o.type === 'practicas'), 'filtro por tipo');

/* Búsqueda sin tildes y sin distinguir mayúsculas: "madrid" encuentra "Madrid". */
assert.ok((await getOpportunities({ q: 'MADRID' })).length > 0, 'búsqueda sin distinguir mayúsculas');

const detail = await getOpportunityBySlug('analista-datos-movilidad');
assert.ok(detail && detail.company.slug === 'metrovia' && detail.process.length === 3, 'detalle por slug');
assert.equal(await getOpportunityBySlug('no-existe'), null, 'slug desconocido: null (notFound)');

/* Solo enlaces http o https: nada de javascript: ni cadenas sueltas. */
assert.equal(isHttpUrl('https://ejemplo.es/cv'), true);
assert.equal(isHttpUrl('javascript:alert(1)'), false);
assert.equal(isHttpUrl('no es un enlace'), false);

console.log('opportunities.test: OK');
