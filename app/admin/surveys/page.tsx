import type { Metadata } from 'next';
import { NavButton } from '@/components/NavButton';
import { SURVEY_ADMIN_STATUSES } from '@/lib/models/survey-admin';
import { getAdminSurveys, getPublishers } from '@/lib/services/survey-admin';
import { SurveyAdminList } from './SurveyAdminList';

export const metadata: Metadata = { title: 'Encuestas · BeWay', robots: { index: false } };

type Search = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Encuestas de Admin CLH (F-05). La búsqueda, la empresa y el estado viven en la URL (?q=&company=&status=) y el servidor
   filtra y cuenta. Un valor que no existe se ignora. Admin direcciona por id (DEC-011). */
export default async function AdminSurveysPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const q = first(search.q)?.trim() ?? '';
  const status = SURVEY_ADMIN_STATUSES.find((s) => s === first(search.status));
  const publishers = await getPublishers();
  const company = publishers.find((p) => p.id === first(search.company))?.id ?? '';
  const page = await getAdminSurveys({ q, status, company });

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Encuestas</h1>
          <p className="text-fg-muted">Las publica una empresa para las personas que la siguen o le interesan. Los datos de esta pantalla son de ejemplo.</p>
        </div>
        <NavButton href="/admin/surveys/new" icon="plus" variant="secondary">
          Nueva encuesta
        </NavButton>
      </header>
      <SurveyAdminList
        items={page.items}
        counts={page.counts}
        publishers={publishers}
        q={q}
        status={status ?? 'all'}
        company={company}
      />
    </div>
  );
}
