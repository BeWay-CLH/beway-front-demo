/* Test del backoffice de Admin CLH (bloque G). Ejecutar desde la raíz del proyecto:
   node --experimental-strip-types lib/services/admin.test.ts
   Mismo resolver mínimo que challenges.test.ts: sin runner ni dependencias. */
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

const admin = await import('./admin');

/* Usuarios: la búsqueda no distingue tildes ni mayúsculas, y los contadores ignoran el estado. */
const users = await admin.getAdminUsers({});
assert.equal(users.counts.all, 6);
assert.equal(users.counts.suspended, 1);
assert.equal(users.counts.active, 5);

const lucia = await admin.getAdminUsers({ q: 'LUCÍA' });
assert.deepEqual(lucia.items.map((u) => u.username), ['lucia-martin'], 'la búsqueda ignora tildes y mayúsculas');

const suspended = await admin.getAdminUsers({ status: 'suspended' });
assert.deepEqual(suspended.items.map((u) => u.username), ['pablo-rey']);
assert.equal(suspended.counts.active, 5, 'el filtro de estado no cambia los contadores');
assert.ok(!('email' in (users.items[0] as object)), 'el listado nunca lleva correo');

assert.equal(await admin.getAdminUser('usr-no-existe'), null, 'id inexistente da null');

/* Moderación: solo retos, con la moderación del fixture (sin entrada = aprobado). */
const challenges = await admin.getAdminChallenges({ status: 'hidden' });
assert.ok(challenges.items.every((c) => c.kind === 'challenge' && c.moderation === 'hidden'));
assert.ok(challenges.items.length >= 1, 'hay al menos un reto oculto de ejemplo');

const opportunities = await admin.getAdminOpportunities({});
assert.ok(opportunities.items.every((o) => o.kind === 'opportunity'));
assert.equal(opportunities.counts.all, opportunities.items.length);

/* Denuncias: nunca salen las que apuntan a algo que ya no existe. */
const reports = await admin.getCommunityReports({});
assert.equal(reports.counts.all, reports.items.length);
assert.ok(reports.items.every((r) => r.targetText.length > 0 && r.targetAuthor.length > 0));
assert.ok(reports.items.some((r) => r.kind === 'reply'), 'hay al menos una respuesta denunciada');

/* Reclamaciones: el motivo de rechazo viene con la solicitud rechazada. */
const rejected = await admin.getClaims({ status: 'rejected' });
assert.equal(rejected.items.length, 1);
assert.ok(rejected.items[0].decisionReason, 'una solicitud rechazada lleva su motivo');

/* Auditoría: de la más reciente a la más antigua; una ficha sin cambios da lista vacía; un id inexistente da null. */
const audit = await admin.getCompanyAudit('cmp-metrovia');
assert.ok(audit, 'Metrovía existe');
const dates = audit.entries.map((e) => e.at);
assert.deepEqual(dates, [...dates].sort().reverse(), 'la auditoría va de la más reciente a la más antigua');
assert.deepEqual((await admin.getCompanyAudit('cmp-orbital'))?.entries, [], 'sin cambios, lista vacía');
assert.equal(await admin.getCompanyAudit('cmp-no-existe'), null, 'ficha inexistente da null (404)');

/* Reportes: los pendientes salen de los mismos datos que las listas. */
const figures = await admin.getAdminReports();
const pendingClaims = figures.kpis.find((k) => k.label === 'Reclamaciones pendientes');
assert.equal(pendingClaims?.value, (await admin.getClaims({ status: 'pending' })).items.length);

console.log('admin.test.ts: todas las comprobaciones pasan');
