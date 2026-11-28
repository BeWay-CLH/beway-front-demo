import type { Metadata } from 'next';
import { Alert } from '@ds';
import { ReportsList } from '@/components/admin-g/ReportsList';
import type { ReportStatus } from '@/lib/models/admin';
import { getCommunityReports } from '@/lib/services/admin';

export const metadata: Metadata = { title: 'Comunidad · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const STATUSES: ReportStatus[] = ['open', 'hidden', 'kept'];

/* Cola de denuncias de la comunidad (BE-065). El estado va en la URL (?status=). Una denuncia de algo que ya no existe no sale. */
export default async function AdminCommunityPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const status = STATUSES.find((s) => s === first(search.status)) ?? 'open';
  const page = await getCommunityReports({ status });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Comunidad</h1>
        <p className="max-w-2xl text-fg-muted">
          Denuncias de conversaciones y respuestas de la comunidad. Ocultar retira el texto de la vista pública; mantener cierra la denuncia.
        </p>
      </header>

      <Alert tone="info" title="Datos de ejemplo">
        Las denuncias son de ejemplo. Nadie las recibe de verdad y las decisiones son simulaciones.
      </Alert>

      <ReportsList items={page.items} counts={page.counts} status={status} />
    </div>
  );
}
