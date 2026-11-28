import type { Metadata } from 'next';
import { Alert } from '@ds';
import { ContentModerationList } from '@/components/admin-g/ContentModerationList';
import type { ModerationStatus } from '@/lib/models/admin';
import { getAdminOpportunities } from '@/lib/services/admin';

export const metadata: Metadata = { title: 'Oportunidades · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const STATUSES: ModerationStatus[] = ['approved', 'in-review', 'hidden'];

/* Moderación de oportunidades (BE-064). La publicación se deriva de la fecha de cierre; la moderación, del fixture. */
export default async function AdminOpportunitiesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';
  const status = STATUSES.find((s) => s === first(search.status));
  const page = await getAdminOpportunities({ q, status });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Oportunidades</h1>
        <p className="max-w-2xl text-fg-muted">Estado de publicación y de moderación de cada oportunidad. Una oportunidad oculta no aparece en el catálogo.</p>
      </header>

      <Alert tone="info" title="Datos de ejemplo">
        Las oportunidades son de ejemplo. Ocultar o aprobar es una simulación.
      </Alert>

      <ContentModerationList kind="opportunity" items={page.items} counts={page.counts} q={q} status={status ?? 'all'} />
    </div>
  );
}
