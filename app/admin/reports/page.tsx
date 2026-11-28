import type { Metadata } from 'next';
import { Alert, Card, Stat, Table } from '@ds';
import { formatCount, formatMonth } from '@/lib/format';
import { getAdminReports } from '@/lib/services/admin';

export const metadata: Metadata = { title: 'Reportes · BeWay', robots: { index: false } };

/* Reportes agregados (BE-067). Solo cifras de conjunto, sin personas concretas. Todo es de ejemplo y se rotula así. */
export default async function AdminReportsPage() {
  const report = await getAdminReports();
  const max = Math.max(...report.byCategory.map((c) => c.value));
  const monthlyRows = report.monthly.map((m) => ({
    id: m.month,
    month: formatMonth(m.month),
    signups: formatCount(m.signups),
    applications: formatCount(m.applications),
    proposals: formatCount(m.proposals),
  }));

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-10 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Reportes</h1>
        <p className="max-w-2xl text-fg-muted">Cifras agregadas de la plataforma. No muestran a ninguna persona en concreto.</p>
      </header>

      <Alert tone="info" title="Datos de ejemplo">
        Todas las cifras de esta página son de ejemplo ({report.period.toLowerCase()}). No salen de la base de datos real.
      </Alert>

      <section aria-labelledby="kpi-title" className="flex flex-col gap-4">
        <h2 id="kpi-title" className="text-h3 font-heading text-fg-heading">
          Resumen <span className="text-sm font-semibold text-fg-muted">Ejemplo</span>
        </h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {report.kpis.map((kpi) => (
            <li key={kpi.label}>
              <Card elevation="none" padding="var(--space-4)">
                <Stat value={formatCount(kpi.value)} label={kpi.label} icon={kpi.icon} align="left" />
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="monthly-title" className="flex flex-col gap-4">
        <h2 id="monthly-title" className="text-h3 font-heading text-fg-heading">
          Actividad por mes <span className="text-sm font-semibold text-fg-muted">Ejemplo</span>
        </h2>
        <Table
          columns={[
            { key: 'month', header: 'Mes' },
            { key: 'signups', header: 'Altas', align: 'right' },
            { key: 'applications', header: 'Candidaturas', align: 'right' },
            { key: 'proposals', header: 'Propuestas', align: 'right' },
          ]}
          rows={monthlyRows}
        />
      </section>

      <section aria-labelledby="category-title" className="flex flex-col gap-4">
        <h2 id="category-title" className="text-h3 font-heading text-fg-heading">
          Intereses de las personas <span className="text-sm font-semibold text-fg-muted">Ejemplo</span>
        </h2>
        <ul className="flex flex-col gap-4">
          {report.byCategory.map((c) => (
            <li key={c.label} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="font-semibold text-fg-heading">{c.label}</span>
                <span className="text-fg-muted">{formatCount(c.value)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-control bg-surface-sunken" aria-hidden="true">
                <div className="h-full rounded-control bg-accent-teal" style={{ width: `${(c.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
