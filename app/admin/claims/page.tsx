import type { Metadata } from 'next';
import { Alert } from '@ds';
import { ClaimsList } from '@/components/admin-g/ClaimsList';
import type { ClaimStatus } from '@/lib/models/admin';
import { getClaims } from '@/lib/services/admin';

export const metadata: Metadata = { title: 'Reclamaciones · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const STATUSES: ClaimStatus[] = ['pending', 'approved', 'rejected'];

/* Solicitudes de reclamación de ficha (BE-066). Por defecto se ven las pendientes. */
export default async function AdminClaimsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const status = STATUSES.find((s) => s === first(search.status)) ?? 'pending';
  const page = await getClaims({ status });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Reclamaciones</h1>
        <p className="max-w-2xl text-fg-muted">
          Representantes que piden gestionar la ficha de una empresa. Apruébalas o recházalas con un motivo.
        </p>
      </header>

      <Alert tone="info" title="Datos de ejemplo">
        Las solicitudes son de ejemplo. Aprobar o rechazar es una simulación.
      </Alert>

      <ClaimsList items={page.items} counts={page.counts} status={status} />
    </div>
  );
}
