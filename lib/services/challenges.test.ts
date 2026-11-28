/* Test del servicio de challenges (Task 05.1). Ejecutar desde la raíz del proyecto:
   node --experimental-strip-types lib/services/challenges.test.ts
   El resolver solo traduce el alias "@/" y los imports sin extensión de Next; no hay runner ni dependencias.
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

const service = await import('./challenges');
const { getChallenges, getChallengeBySlug, getProposal, getRecommendedChallenges } = service;

const LUCIA = 'usr-lucia-martin';

const all = await getChallenges({});
assert.equal(all.length, 14, 'catálogo completo: 8 challenges y 6 miniproyectos');

const challenges = await getChallenges({ kind: 'challenge' });
assert.equal(challenges.length, 8);
assert.ok(challenges.every((c) => c.kind === 'challenge'), 'el filtro por tipo solo deja challenges');

const projects = await getChallenges({ kind: 'miniproject' });
assert.equal(projects.length, 6);
assert.ok(projects.every((c) => c.kind === 'miniproject'), 'el filtro por tipo solo deja miniproyectos');

const metrovia = await getChallenges({ companySlug: 'metrovia' });
assert.deepEqual(metrovia.map((c) => c.slug).sort(), ['limpieza-de-datos-de-viajes', 'rutas-de-flota-urbana']);
assert.ok(metrovia.every((c) => c.company.slug === 'metrovia'), 'el filtro por empresa deja solo sus registros');

const metroviaChallenges = await getChallenges({ companySlug: 'metrovia', kind: 'challenge' });
assert.equal(metroviaChallenges.length, 1, 'empresa y tipo se combinan');

const trazo = await getChallenges({ companySlug: 'trazo' });
assert.deepEqual(trazo, [], 'una empresa publicada sin registros da una lista vacía');

assert.ok(all.every((c) => c.participation === 'none'), 'sin userId, nadie tiene participación');

const lucia = await getChallenges({ kind: 'challenge', userId: LUCIA });
assert.equal(lucia.find((c) => c.slug === 'rutas-de-flota-urbana')?.participation, 'draft');
assert.equal(lucia.find((c) => c.slug === 'asistente-de-consultas-internas')?.participation, 'submitted');
assert.equal(lucia.find((c) => c.slug === 'prediccion-de-demanda-en-almacen')?.participation, 'none');

const byText = await getChallenges({ q: 'AUTOBUS' });
assert.ok(byText.some((c) => c.slug === 'rutas-de-flota-urbana'), 'la búsqueda ignora mayúsculas y tildes');

const detail = await getChallengeBySlug('limpieza-de-datos-de-viajes');
assert.equal(detail?.kind, 'miniproject');
assert.equal(await getChallengeBySlug('no-existe'), null, 'slug inexistente da null');

const draft = await getProposal(LUCIA, 'rutas-de-flota-urbana');
assert.ok(draft?.title, 'Lucía tiene propuesta en su borrador');
assert.equal(await getProposal('usr-marcos-gil', 'rutas-de-flota-urbana'), null, 'sin propuesta da null');

const recommended = await getRecommendedChallenges(LUCIA, 10);
assert.ok(
  recommended.every((c) => c.kind === 'challenge' && c.status !== 'closed' && c.participation !== 'submitted'),
  'recomendados: solo challenges abiertos o próximos que no se han enviado',
);

console.log('challenges.test: ok');
