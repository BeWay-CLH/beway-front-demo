import { companyRecords } from '@/data/fixtures/companies';
import { editorialByCompany, reviewRecords } from '@/data/fixtures/editorial';
import type { Simulated } from '@/lib/models/common';
import type { CompanyModuleVM, CompanyRecord } from '@/lib/models/company';
import {
  type AdminCompanyFilter,
  type AdminCompanyPageVM,
  type AdminCompanyVM,
  type CompanyEditorVM,
  type EditorialStatus,
  MODULE_ORDER,
  MODULE_TITLES,
  type ReviewDetailVM,
  type ReviewVM,
} from '@/lib/models/editorial';

/* Única puerta al backoffice editorial (BE-016, BE-017). Hoy lee fixtures; con la API cambia el cuerpo, no la firma.
   Lee también los borradores y los archivados: el catálogo público (lib/services/companies.ts) solo ve las publicadas.
   shortcut: lee `companyRecords` del fixture porque companies no exporta fichas en borrador; cambiar a su exportación
   de admin (p. ej. getCompanyRecordsForAdmin) cuando exista BE-016. */

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* Un registro sin estado editorial (no debería pasar en el fixture) se deriva de su `status` público. */
function statusOf(r: CompanyRecord): EditorialStatus {
  return editorialByCompany[r.id]?.status ?? (r.status === 'published' ? 'published' : 'draft');
}

/* Sin editor propio (las marcas de la guía, por ejemplo), la ficha la lleva el equipo CLH. */
const editorOf = (id: string) => editorialByCompany[id]?.lastEditor ?? 'Equipo CLH';

function toAdmin(r: CompanyRecord): AdminCompanyVM {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    logo: r.logo,
    status: statusOf(r),
    lastReviewedAt: r.lastReviewedAt,
    lastEditor: editorOf(r.id),
  };
}

/* Listado de fichas (F-02): búsqueda por nombre o categoría y filtro por estado. Los contadores ignoran el estado. */
export async function getAdminCompanies({ q = '', status }: AdminCompanyFilter = {}): Promise<AdminCompanyPageVM> {
  const term = normalize(q.trim());
  const all = companyRecords
    .map(toAdmin)
    .filter((c) => !term || normalize(c.name).includes(term) || normalize(c.category).includes(term));
  const counts = { all: all.length, draft: 0, 'in-review': 0, published: 0, 'changes-requested': 0, archived: 0 };
  for (const c of all) counts[c.status] += 1;
  return { items: status ? all.filter((c) => c.status === status) : all, counts };
}

/* Editor de una ficha por id (F-03). `null` = no existe → notFound(). Siempre cinco módulos, en orden. */
export async function getEditorCompany(id: string): Promise<CompanyEditorVM | null> {
  const r = companyRecords.find((c) => c.id === id);
  if (!r) return null;
  const e = editorialByCompany[id];
  const modules: CompanyModuleVM[] = MODULE_ORDER.map(
    (kind) => r.modules.find((m) => m.kind === kind) ?? { kind, title: MODULE_TITLES[kind], items: [] },
  );
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category,
    categoryIcon: r.categoryIcon,
    description: r.description,
    logo: r.logo,
    status: statusOf(r),
    lastReviewedAt: r.lastReviewedAt,
    lastEditor: editorOf(id),
    changesRequest: e?.changesRequest,
    modules,
  };
}

/* Cola editorial (F-04): envíos pendientes, los más recientes primero. */
export async function getReviewQueue(): Promise<ReviewVM[]> {
  return reviewRecords
    .map((rv) => {
      const r = companyRecords.find((c) => c.id === rv.companyId);
      return r && toReview(rv, r);
    })
    .filter((rv): rv is ReviewVM => Boolean(rv))
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
}

function toReview(rv: (typeof reviewRecords)[number], r: CompanyRecord): ReviewVM {
  return {
    id: rv.id,
    companyId: r.id,
    companyName: r.name,
    companySlug: r.slug,
    logo: r.logo,
    sentBy: rv.sentBy,
    sentAt: rv.sentAt,
    changedModules: rv.modules.map((m) => m.kind),
  };
}

/* Detalle de un envío con antes (publicado) y después (envío) por módulo (F-04). `null` → notFound(). */
export async function getReview(id: string): Promise<ReviewDetailVM | null> {
  const rv = reviewRecords.find((x) => x.id === id);
  const r = rv && companyRecords.find((c) => c.id === rv.companyId);
  if (!rv || !r) return null;
  return {
    ...toReview(rv, r),
    changes: rv.modules.map((after) => ({
      kind: after.kind,
      before: r.modules.find((m) => m.kind === after.kind) ?? null,
      after,
    })),
  };
}

/* Escrituras simuladas: no cambian ningún dato (DEC-006). Los contratos ya son los definitivos. */
export async function saveCompanyDraft(_companyId: string, _modules: CompanyModuleVM[]): Promise<Simulated> {
  return { simulated: true };
}

export async function sendCompanyToReview(_companyId: string): Promise<Simulated> {
  return { simulated: true };
}

export async function approveReview(_reviewId: string): Promise<Simulated> {
  return { simulated: true };
}

export async function requestReviewChanges(_reviewId: string, _comment: string): Promise<Simulated> {
  return { simulated: true };
}
