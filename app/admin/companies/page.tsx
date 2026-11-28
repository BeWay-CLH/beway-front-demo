import type { Metadata } from 'next';
import { AdminCompanyList } from '@/components/admin/AdminCompanyList';
import { EDITORIAL_STATUSES } from '@/components/admin/editorial';
import { getAdminCompanies } from '@/lib/services/editorial';

export const metadata: Metadata = { title: 'Fichas de empresa · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Fichas de empresa (F-02). La búsqueda y el estado viven en la URL (?q=&status=) y el servidor filtra y cuenta.
   Un estado que no existe se ignora y se muestran todas. Admin direcciona por id (DEC-011). */
export default async function CompaniesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';
  const status = EDITORIAL_STATUSES.find((s) => s === first(search.status));
  const page = await getAdminCompanies({ q, status });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Fichas de empresa</h1>
        <p className="text-fg-muted">Edita el contenido de cada ficha y envíalo a revisión antes de publicarlo.</p>
      </header>
      <AdminCompanyList items={page.items} counts={page.counts} q={q} status={status ?? 'all'} />
    </div>
  );
}
