import type { Metadata } from 'next';
import { NavButton } from '@/components/NavButton';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatCount, formatDate } from '@/lib/format';
import { getPortalSurveys } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Encuestas · BeWay', robots: { index: false } };

const status = {
  draft: { label: 'Borrador', tone: 'neutral' },
  published: { label: 'Publicada', tone: 'success' },
  closed: { label: 'Cerrada', tone: 'neutral' },
} as const;

/* Encuestas de la empresa (BE-068): las que publica ella. El editor es el de Admin CLH con la empresa fijada. */
export default async function CompanySurveysPage() {
  const { items } = await getPortalSurveys(await requireCompanyId());
  return (
    <PortalPage
      title="Encuestas"
      intro="Las publicas para las personas que te siguen o que tienen tu sector entre sus intereses."
      example="Las respuestas son de ejemplo y nada se guarda de verdad."
      action={
        <NavButton href="/company/surveys/new" icon="plus" variant="secondary">
          Nueva encuesta
        </NavButton>
      }
    >
      <PortalList
        label="encuesta"
        titleHeader="Encuesta"
        columns={[
          { key: 'dates', header: 'Fechas', width: '16rem' },
          { key: 'responses', header: 'Respuestas (ejemplo)', width: '10rem', align: 'right' },
        ]}
        rows={items.map((s) => ({
          id: s.id,
          title: s.title,
          href: `/company/surveys/${s.id}/edit`,
          status: status[s.status],
          cells: {
            dates: [s.opensAt && `Abre el ${formatDate(s.opensAt)}`, s.closesAt && `Cierra el ${formatDate(s.closesAt)}`].filter(Boolean).join(' · ') || '—',
            responses: formatCount(s.responses),
          },
        }))}
        empty={{ title: 'Aún no tienes encuestas', description: 'Crea la primera para conocer mejor al talento.' }}
      />
    </PortalPage>
  );
}
