import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, EmptyState, Table } from '@ds';
import { AUDIT_ACTION_LABELS } from '@/components/admin-g/labels';
import { NavButton } from '@/components/NavButton';
import { formatDate } from '@/lib/format';
import { getCompanyAudit } from '@/lib/services/admin';

export const metadata: Metadata = { title: 'Auditoría de ficha · BeWay', robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

/* Auditoría privada de una ficha (BE-067): quién cambió qué y cuándo. Solo Admin CLH; nunca aparece en la ficha pública.
   Un id que no existe da 404 dentro del backoffice. Una ficha sin cambios registrados muestra su vacío. */
export default async function CompanyAuditPage({ params }: Props) {
  const { id } = await params;
  const audit = await getCompanyAudit(id);
  if (!audit) notFound();

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Panel', href: '/admin/dashboard' },
          { label: 'Fichas', href: '/admin/companies' },
          { label: audit.company.name, href: `/admin/companies/${id}/edit` },
          { label: 'Auditoría' },
        ]}
      />

      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Auditoría de {audit.company.name}</h1>
          <p className="max-w-2xl text-fg-muted">Historial privado de cambios: quién cambió qué y cuándo. No aparece en la ficha pública.</p>
        </div>
        <NavButton href={`/admin/companies/${id}/edit`} variant="outline" icon="arrow-left">
          Volver al editor
        </NavButton>
      </header>

      {audit.entries.length === 0 ? (
        <EmptyState
          icon="history"
          title="Sin cambios registrados"
          description="Cuando se edite la ficha o cambie su estado, verás aquí cada cambio."
        />
      ) : (
        <ol className="flex flex-col">
          {audit.entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-4 border-t border-line-subtle py-6 first:border-t-0">
              <div className="flex flex-col gap-1">
                <h2 className="text-h3 font-heading text-fg-heading">{AUDIT_ACTION_LABELS[entry.action]}</h2>
                <p className="text-sm text-fg-muted">
                  {formatDate(entry.at.slice(0, 10))}, {entry.at.slice(11, 16)} · {entry.actor}
                </p>
              </div>
              {entry.changes.length > 0 ? (
                <Table
                  dense
                  columns={[
                    { key: 'field', header: 'Campo' },
                    { key: 'before', header: 'Antes' },
                    { key: 'after', header: 'Después' },
                  ]}
                  rows={entry.changes.map((change, i) => ({ id: `${entry.id}-${i}`, ...change }))}
                />
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
