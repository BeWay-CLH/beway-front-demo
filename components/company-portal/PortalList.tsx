'use client';

import Link from 'next/link';
import { Badge, Card, EmptyState, Table, type TableColumn } from '@ds';

/* Listado del Company Portal: `Table` en escritorio y lista de tarjetas en móvil, como en el backoffice. Los datos llegan ya
   formateados como texto desde la página de servidor (no se pasan funciones a un componente de cliente). */

export type PortalRow = {
  id: string;
  title: string;
  href?: string;
  subtitle?: string;
  status?: { label: string; tone: 'neutral' | 'accent' | 'navy' | 'success' | 'warning' | 'danger' };
  cells: Record<string, string>;
};

export type PortalColumn = { key: string; header: string; align?: 'left' | 'right'; width?: string };

export function PortalList({
  titleHeader,
  columns,
  rows,
  empty,
  label,
}: {
  titleHeader: string;
  columns: PortalColumn[];
  rows: PortalRow[];
  empty: { title: string; description: string };
  label: string;
}) {
  if (rows.length === 0) return <EmptyState icon="inbox" title={empty.title} description={empty.description} />;

  const titleOf = (r: PortalRow) =>
    r.href ? (
      <Link href={r.href} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
        {r.title}
      </Link>
    ) : (
      <span className="font-semibold text-fg-heading">{r.title}</span>
    );

  const tableColumns: TableColumn<PortalRow>[] = [
    {
      key: 'title',
      header: titleHeader,
      render: (r) => (
        <div className="flex flex-col gap-1">
          {titleOf(r)}
          {r.subtitle ? <span className="text-sm text-fg-muted">{r.subtitle}</span> : null}
        </div>
      ),
    },
    ...columns.map((c): TableColumn<PortalRow> => ({ key: c.key, header: c.header, align: c.align, width: c.width, render: (r) => r.cells[c.key] ?? '—' })),
    ...(rows.some((r) => r.status)
      ? [{ key: 'status', header: 'Estado', width: '10rem', render: (r: PortalRow) => (r.status ? <Badge tone={r.status.tone}>{r.status.label}</Badge> : null) }]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-fg-muted" aria-live="polite">
        {rows.length === 1 ? `1 ${label}` : `${rows.length} ${label}s`}
      </p>
      <div className="hidden md:block">
        <Table columns={tableColumns} rows={rows} />
      </div>
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r) => (
          <li key={r.id}>
            <Card elevation="none" padding="var(--space-4)">
              <div className="flex flex-col gap-3">
                {r.status ? <Badge tone={r.status.tone}>{r.status.label}</Badge> : null}
                <div className="flex flex-col gap-1">
                  {titleOf(r)}
                  {r.subtitle ? <span className="text-sm text-fg-muted">{r.subtitle}</span> : null}
                </div>
                <dl className="flex flex-col gap-1 text-sm text-fg-muted">
                  {columns.map((c) => (
                    <div key={c.key} className="flex gap-2">
                      <dt>{c.header}:</dt>
                      <dd className="text-fg-body">{r.cells[c.key] ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
