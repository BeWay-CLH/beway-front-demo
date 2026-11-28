#!/usr/bin/env node
/* Smoke de la puerta de verificación: estado HTTP, errores de página, overlay/“Application error”
   y desbordamiento horizontal, en claro y oscuro, a 390, 768 y 1440 px.
   Uso:
     node scripts/smoke.mjs <url-base> <rutas.json> [--concurrency=4] > salida.json
   <rutas.json>: [{"path": "/talent/courses", "session": "lucia|marcos|elena|none", "expect": "ok|404|redirect"}]
     session por defecto "none"; expect por defecto "ok".
   Las rutas de una cuenta que no existe en data/fixtures/accounts.ts se saltan (se listan en "saltadas").
   Requiere: npx playwright install chromium (una vez). */

import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const args = process.argv.slice(2);
const [base, routesFile, ...rest] = args;
if (!base || !routesFile) {
  console.error('Uso: node scripts/smoke.mjs <url-base> <rutas.json> [--concurrency=4]');
  process.exit(2);
}
const concurrencyArg = rest.find((a) => a.startsWith('--concurrency='));
const concurrency = concurrencyArg ? Number(concurrencyArg.split('=')[1]) : 4;

const THEMES = ['light', 'dark'];
const SIZES = [[390, 844], [768, 1024], [1440, 900]];
const KNOWN_SESSIONS = new Set(['lucia', 'marcos', 'elena', 'none']);
const EXPECTS = new Set(['ok', '404', 'redirect']);
const CHECKS_PER_JOB = 4;

// Cuentas existentes: claves de primer nivel de demoAccounts en data/fixtures/accounts.ts.
const accountsSrc = await readFile(new URL('../data/fixtures/accounts.ts', import.meta.url), 'utf8');
const existingAccounts = new Set([...accountsSrc.matchAll(/^[ \t]{2}([a-z]+):\s*\{/gm)].map((m) => m[1]));

const routes = JSON.parse(await readFile(routesFile, 'utf8'));
const skipped = [];
const jobs = [];
for (const r of routes) {
  const session = r.session ?? 'none';
  const expect = r.expect ?? 'ok';
  if (!KNOWN_SESSIONS.has(session)) throw new Error(`Sesión desconocida en ${r.path}: ${session}`);
  if (!EXPECTS.has(expect)) throw new Error(`Expect desconocido en ${r.path}: ${expect}`);
  if (session !== 'none' && !existingAccounts.has(session)) {
    skipped.push({ ruta: r.path, sesion: session, motivo: 'la cuenta no existe en data/fixtures/accounts.ts' });
    continue;
  }
  for (const [w, h] of SIZES) {
    for (const theme of THEMES) {
      jobs.push({ path: r.path, session, expect, theme, w, h });
    }
  }
}

// SMOKE_CHROMIUM: ruta opcional a un ejecutable de Chromium ya instalado (si la build de Playwright no está descargada).
const browser = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {});
const failures = [];

async function runJob(job) {
  const context = await browser.newContext({
    viewport: { width: job.w, height: job.h },
    colorScheme: job.theme === 'dark' ? 'dark' : 'light',
    deviceScaleFactor: 1,
  });
  const problems = [];
  const pageErrors = [];
  const consoleErrors = [];
  try {
    await context.addInitScript((t) => {
      try { localStorage.setItem('beway-theme', t); } catch { /* sin almacenamiento */ }
    }, job.theme);
    if (job.session !== 'none') {
      await context.addCookies([{ name: 'bw_demo', value: job.session, url: base }]);
    }
    const page = await context.newPage();
    page.on('pageerror', (e) => pageErrors.push(`pageerror: ${e.message.split('\n')[0].slice(0, 300)}`));
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`console.error: ${m.text().slice(0, 300)}`);
    });

    const target = new URL(job.path, base).toString();
    let status = null;
    let finalUrl = null;
    try {
      const response = await page.goto(target, { waitUntil: 'load', timeout: 45000 });
      status = response ? response.status() : null;
      finalUrl = page.url();
      await page.waitForTimeout(400); // deja terminar el render en streaming y los efectos al montar
    } catch (e) {
      problems.push(`navegación: ${e.message.split('\n')[0].slice(0, 300)}`);
      return problems;
    }

    // Estado HTTP coherente con expect.
    if (job.expect === 'ok' && status !== 200) problems.push(`estado HTTP ${status}, se esperaba 200`);
    if (job.expect === '404' && status !== 404) problems.push(`estado HTTP ${status}, se esperaba 404`);
    if (job.expect === 'redirect') {
      if (finalUrl === target) problems.push('no hubo redirección: la URL final es la pedida');
      if (status !== 200) problems.push(`estado HTTP tras redirección ${status}, se esperaba 200`);
    }

    // Errores de página; los 404 esperados cargan recursos que fallan a propósito.
    const expected404 = job.expect === '404' && status === 404;
    for (const msg of consoleErrors) {
      if (expected404 && msg.includes('Failed to load resource')) continue;
      problems.push(msg);
    }
    problems.push(...pageErrors);

    // Overlay de error, texto de error y desbordamiento horizontal.
    const dom = await page.evaluate(() => {
      const describe = (el) => {
        const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
        const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''} "${text}"`;
      };
      let widest = null;
      let right = 0;
      for (const el of document.body.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.right > right) { right = r.right; widest = el; }
      }
      return {
        text: document.body ? document.body.innerText : '',
        overlay: !!document.querySelector('nextjs-portal, vite-error-overlay, #__next-build-watcher'),
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        widest: widest ? describe(widest) : null,
        widestRight: Math.round(right),
      };
    });
    if (dom.overlay) problems.push('overlay de error presente');
    if (/Application error|Unhandled Runtime Error/i.test(dom.text)) problems.push('texto "Application error" en la página');
    if (dom.scrollWidth > dom.innerWidth + 1) {
      problems.push(`desbordamiento horizontal: scrollWidth ${dom.scrollWidth} > ${dom.innerWidth}; elemento más ancho: ${dom.widest} (borde derecho ${dom.widestRight}px)`);
    }
  } catch (e) {
    problems.push(`error del smoke: ${e.message.split('\n')[0].slice(0, 300)}`);
  } finally {
    await context.close();
  }
  return problems;
}

let next = 0;
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++];
    const problems = await runJob(job);
    console.error(`[${next}/${jobs.length}] ${job.path} ${job.session} ${job.theme} ${job.w}x${job.h} ${problems.length ? 'FALLO' : 'ok'}`);
    if (problems.length) {
      failures.push({ ruta: job.path, sesion: job.session, tema: job.theme, tamano: `${job.w}x${job.h}`, problemas: problems });
    }
  }
}

try {
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, () => worker()));
} finally {
  await browser.close();
}

failures.sort((a, b) => `${a.ruta}|${a.tamano}|${a.tema}`.localeCompare(`${b.ruta}|${b.tamano}|${b.tema}`));
console.log(JSON.stringify({
  base,
  rutas: routes.length,
  saltadas: skipped,
  combinaciones: jobs.length,
  comprobaciones: jobs.length * CHECKS_PER_JOB,
  fallos: failures,
}, null, 2));
process.exitCode = failures.length ? 1 : 0;
