'use client';

import type { ReactNode } from 'react';
import { Card, Table, type TableColumn } from '@ds';
import { formatCount } from '@/lib/format';

/* Listado de Admin CLH: `Table` en escritorio y lista de tarjetas en móvil (como en las fichas, F-02). Las columnas y la tarjeta
   las pone el listado que lo usa; este componente solo las reparte. */
export function RecordTable<T extends { id: string }>({
  columns,
  rows,
  card,
  empty,
}: {
  columns: TableColumn<T>[];
  rows: T[];
  card: (row: T) => ReactNode;
  empty: ReactNode;
}) {
  if (rows.length === 0) return <>{empty}</>;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-fg-muted" aria-live="polite">
        {rows.length === 1 ? '1 resultado' : `${formatCount(rows.length)} resultados`}
      </p>
      <div className="hidden lg:block">
        <Table columns={columns} rows={rows} />
      </div>
      <ul className="flex flex-col gap-3 lg:hidden">
        {rows.map((row) => (
          <li key={row.id}>
            <Card elevation="none" padding="var(--space-4)">
              {card(row)}
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
