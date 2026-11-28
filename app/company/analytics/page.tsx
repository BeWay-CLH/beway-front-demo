import type { Metadata } from 'next';
import { Card, StatStrip } from '@ds';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatCount } from '@/lib/format';
import { getPortalAnalytics } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Analítica · BeWay', robots: { index: false } };

/* Analítica (BE-073). Cifras agregadas y de ejemplo: nunca datos de una persona. */
export default async function CompanyAnalyticsPage() {
  const data = await getPortalAnalytics(await requireCompanyId());
  return (
    <PortalPage
      title="Analítica"
      intro="Cómo responde el talento a lo que publicas. Solo ves cifras agregadas."
      example="Todas las cifras son de ejemplo. Las reales llegarán con la API."
    >
      {data ? (
        <>
          <p className="text-sm text-fg-muted">{data.period} (ejemplo)</p>
          <Card elevation="none" padding="var(--space-2)">
            <StatStrip items={data.metrics.map((m) => ({ value: formatCount(m.value), label: `${m.label} (ejemplo)`, icon: m.icon }))} />
          </Card>
          <section aria-labelledby="top-content" className="flex flex-col gap-4">
            <h2 id="top-content" className="text-h3 font-heading text-fg-heading">
              Lo que más funciona (ejemplo)
            </h2>
            <PortalList
              label="contenido"
              titleHeader="Contenido"
              columns={[
                { key: 'kind', header: 'Tipo', width: '10rem' },
                { key: 'views', header: 'Visitas', width: '8rem', align: 'right' },
                { key: 'actions', header: 'Acciones', width: '8rem', align: 'right' },
              ]}
              rows={data.topContent.map((c) => ({ id: c.id, title: c.title, cells: { kind: c.kind, views: formatCount(c.views), actions: formatCount(c.actions) } }))}
              empty={{ title: 'Sin datos todavía', description: 'Publica contenido para ver cómo responde el talento.' }}
            />
          </section>
        </>
      ) : (
        <PortalList label="dato" titleHeader="Contenido" columns={[]} rows={[]} empty={{ title: 'Sin datos todavía', description: 'Publica contenido para ver cómo responde el talento.' }} />
      )}
    </PortalPage>
  );
}
