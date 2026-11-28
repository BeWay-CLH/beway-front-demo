/* View Models del backoffice editorial (F-01..F-04). Solo Admin CLH los ve: ningún VM público lleva estado editorial.
   Admin direcciona por `id` (cmp-…), nunca por slug (DEC-011). */
import type { CompanyModuleKind, CompanyModuleVM } from './company';

export type EditorialStatus = 'draft' | 'in-review' | 'published' | 'changes-requested' | 'archived';

/* Orden fijo del editor: siempre los cinco módulos, aunque estén vacíos, para poder completarlos. */
export const MODULE_ORDER: CompanyModuleKind[] = ['summary', 'culture', 'programs', 'openings', 'locations'];

export const MODULE_TITLES: Record<CompanyModuleKind, string> = {
  summary: 'Resumen',
  culture: 'Cultura',
  programs: 'Programas',
  openings: 'Vacantes destacadas',
  locations: 'Sedes',
};

export type AdminCompanyVM = {
  id: string;
  slug: string;
  name: string;
  category: string;
  logo?: string;
  status: EditorialStatus;
  lastReviewedAt: string;
  lastEditor: string;
};

export type AdminCompanyFilter = { q?: string; status?: EditorialStatus };

/* `counts` cuenta por estado con la búsqueda aplicada, para que las pestañas digan cuántas hay. */
export type AdminCompanyPageVM = {
  items: AdminCompanyVM[];
  counts: Record<EditorialStatus | 'all', number>;
};

export type CompanyEditorVM = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryIcon: string;
  description: string;
  logo?: string;
  status: EditorialStatus;
  lastReviewedAt: string;
  lastEditor: string;
  changesRequest?: { at: string; comment: string };
  /* Siempre cinco, en MODULE_ORDER. Un módulo sin contenido llega con `items: []`. */
  modules: CompanyModuleVM[];
};

/* Un envío de la cola: qué empresa, quién lo envió, cuándo y qué módulos cambian (BE-017). */
export type ReviewVM = {
  id: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  logo?: string;
  sentBy: string;
  sentAt: string;
  changedModules: CompanyModuleKind[];
};

/* `before` es lo publicado; `null` si el módulo no tenía contenido. */
export type ReviewChangeVM = {
  kind: CompanyModuleKind;
  before: CompanyModuleVM | null;
  after: CompanyModuleVM;
};

export type ReviewDetailVM = ReviewVM & { changes: ReviewChangeVM[] };

export type ModuleError = { kind: CompanyModuleKind; index?: number; message: string };

/* Reglas de BE-016: el resumen es obligatorio y cada elemento tiene nombre. Las usan el editor y la acción (frontera). */
export function moduleErrors(modules: CompanyModuleVM[]): ModuleError[] {
  const errors: ModuleError[] = [];
  if (!modules.find((m) => m.kind === 'summary')?.body?.trim()) {
    errors.push({ kind: 'summary', message: 'El resumen es obligatorio.' });
  }
  for (const m of modules) {
    (m.items ?? []).forEach((item, index) => {
      if (!item.label.trim()) errors.push({ kind: m.kind, index, message: 'Cada elemento necesita un nombre.' });
    });
  }
  return errors;
}
