import type { Metadata } from 'next';
import { CommunityList } from '@/components/community/CommunityList';
import { CommunityRules } from '@/components/community/CommunityRules';
import { requireSession } from '@/lib/session';
import { getCommunityTopics } from '@/lib/services/community';
import { getCompanyRefs } from '@/lib/services/companies';

export const metadata: Metadata = { title: 'Comunidad · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Comunidad de talento (BE-051). La búsqueda y la empresa viven en la URL (?q=&company=) y las resuelve el servidor.
   Un slug que no es de una empresa publicada se ignora. Una empresa publicada sin conversaciones da la lista vacía, con su
   nombre en el selector. Las fichas de empresa enlazan con ?company=<slug>. */
export default async function CommunityPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireSession();
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';

  const [all, refs] = await Promise.all([getCommunityTopics(), getCompanyRefs()]);
  const requested = first(search.company);
  const company = Object.values(refs).find((c) => c.slug === requested);
  const shown = await getCommunityTopics({ q, company: company?.slug });

  const companies = [
    ...all.flatMap((t) => (t.company ? [t.company] : [])),
    ...(company ? [{ slug: company.slug, name: company.name }] : []),
  ]
    .filter((c, i, list) => list.findIndex((x) => x.slug === c.slug) === i)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Comunidad</h1>
        <p className="text-fg-muted">Conversaciones por tema, con empresas y con otras personas del talento. Los autores son de ejemplo.</p>
      </header>

      <CommunityRules />

      <CommunityList topics={shown} total={all.length} companies={companies} filter={{ q, company: company?.slug }} />
    </div>
  );
}
