import type { Metadata } from 'next';
import { SurveyList } from '@/components/survey/SurveyList';
import { requireSession } from '@/lib/session';
import { getSurveys, matches } from '@/lib/services/surveys';

export const metadata: Metadata = { title: 'Encuestas · BeWay' };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Encuestas de las empresas que sigues o que te interesan (E-02, DEC-016). La búsqueda y la empresa viven en la URL
   (?q=&company=). Una empresa sin encuestas se ignora, como hace el selector, para que el filtro coincida con lo que se ve. */
export default async function SurveysPage({ searchParams }: { searchParams: Promise<Search> }) {
  const session = await requireSession();
  const search = await searchParams;
  const all = await getSurveys(session.userId);
  const company = first(search.company);
  const filter = {
    q: first(search.q)?.trim() ?? '',
    company: company && all.some((s) => s.publisher.slug === company) ? company : '',
  };
  const shown = all.filter((s) => matches(s, filter));
  return <SurveyList userId={session.userId} surveys={all} shown={shown} filter={filter} />;
}
