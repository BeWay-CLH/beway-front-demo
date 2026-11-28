import type { Metadata } from 'next';
import { SectionLabel } from '@ds';
import { OpportunityCatalog } from '@/components/opportunity/OpportunityCatalog';
import { modalities, types } from '@/components/opportunity/opportunity-labels';
import type { OpportunityFilter } from '@/lib/models/opportunity';
import { requireSession } from '@/lib/session';
import { getCompanyRefs } from '@/lib/services/companies';
import { getOpportunities } from '@/lib/services/opportunities';

export const metadata: Metadata = { title: 'Oportunidades · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Catálogo de oportunidades (ficha 27). Búsqueda, empresa, modalidad y tipo viven en la URL y se resuelven aquí; un valor
   que no existe se ignora. La empresa se valida contra las publicadas, así que una sin oportunidades da un vacío y no se
   ignora. Lo guardado está en el navegador (?saved=1), así que la vista de guardadas la aplica el cliente. */
export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const session = await requireSession();
  const search = await searchParams;

  const [all, refs] = await Promise.all([getOpportunities(), getCompanyRefs()]);
  const companies = Object.values(refs)
    .map((c) => ({ slug: c.slug, name: c.name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  const filter: OpportunityFilter = {
    q: first(search.q)?.trim().slice(0, 80) || undefined,
    companySlug: companies.find((c) => c.slug === first(search.company))?.slug,
    modality: modalities.find((m) => m === first(search.modality)),
    type: types.find((t) => t === first(search.type)),
  };
  const shown = await getOpportunities(filter);

  return (
    <div className="mx-auto flex w-full max-w-290 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-4">
        <SectionLabel>Oportunidades profesionales</SectionLabel>
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">El siguiente paso puede estar aquí.</h1>
        <p className="max-w-2xl text-fg-muted">
          Oportunidades de las empresas del programa. Guarda las que te interesen y prepara tu candidatura con tu perfil.
        </p>
      </header>

      <OpportunityCatalog
        userId={session.userId}
        items={shown}
        total={all.length}
        companies={companies}
        filter={filter}
        savedView={first(search.saved) === '1'}
      />
    </div>
  );
}
