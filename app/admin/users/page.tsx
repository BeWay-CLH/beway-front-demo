import type { Metadata } from 'next';
import { Alert } from '@ds';
import { UsersList } from '@/components/admin-g/UsersList';
import { getAdminUsers } from '@/lib/services/admin';
import type { AdminUserStatus } from '@/lib/models/admin';

export const metadata: Metadata = { title: 'Usuarios · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const STATUSES: AdminUserStatus[] = ['active', 'suspended'];

/* Usuarios (BE-063). La búsqueda y el estado viven en la URL (?q=&status=). Un estado que no existe se ignora. */
export default async function UsersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';
  const status = STATUSES.find((s) => s === first(search.status));
  const page = await getAdminUsers({ q, status });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Usuarios</h1>
        <p className="max-w-2xl text-fg-muted">Cuentas de personas, sus roles y su estado. Entra en una cuenta para suspenderla o cambiar sus roles.</p>
      </header>

      <Alert tone="info" title="Datos de ejemplo">
        Las cuentas son de ejemplo. Las acciones se simulan y no cambian ninguna cuenta real.
      </Alert>

      <UsersList items={page.items} counts={page.counts} q={q} status={status ?? 'all'} />
    </div>
  );
}
