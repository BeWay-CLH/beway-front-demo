import type { Metadata } from 'next';
import { ChallengeCatalog } from '@/components/challenge/ChallengeCatalog';
import { requireSession } from '@/lib/session';
import { getCompanyRefs } from '@/lib/services/companies';
import { getChallenges } from '@/lib/services/challenges';

export const metadata: Metadata = { title: 'Miniproyectos · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Catálogo de miniproyectos (ficha 19). Misma familia de filtros que los challenges, pero con su propia tarjeta: blanca y sin
   franja de color. La búsqueda y la empresa viven en la URL (?q=&company=); la empresa se valida contra las publicadas, igual
   que en los challenges. */
export default async function MiniprojectsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const session = await requireSession();
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';
  const requested = first(search.company);
  const company = Object.values(await getCompanyRefs()).find((c) => c.slug === requested);

  const all = await getChallenges({ kind: 'miniproject', userId: session.userId });
  const shown = await getChallenges({ kind: 'miniproject', q, companySlug: company?.slug, userId: session.userId });
  const open = all.filter((c) => c.status === 'open').length;

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-h2 text-fg-heading md:text-h1">Pequeños proyectos. Evidencias reales.</h1>
        <p className="text-fg-muted">Prácticas guiadas de una empresa que puedes llevar a tu portfolio al terminarlas.</p>
      </header>

      <ChallengeCatalog
        kind="miniproject"
        items={shown}
        total={all.length}
        allItems={all}
        company={company}
        q={q}
        context={open === 1 ? 'Hay 1 miniproyecto abierto.' : `Hay ${open} miniproyectos abiertos.`}
        userId={session.userId}
      />
    </div>
  );
}
