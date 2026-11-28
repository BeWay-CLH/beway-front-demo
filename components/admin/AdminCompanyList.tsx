'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button, Card, EmptyState, Field, Input, Table, type TableColumn, type TabItem } from '@ds';
import { KeyboardTabs } from '@/components/tabs/KeyboardTabs';
import { formatDate } from '@/lib/format';
import type { AdminCompanyVM, EditorialStatus } from '@/lib/models/editorial';
import { EDITORIAL_STATUSES, EditorialBadge } from './editorial';

/* Listado de fichas (F-02). La búsqueda y el estado viven en la URL (?q=&status=) y los resuelve el servidor; este
   componente solo la actualiza. Escritorio: `Table`. Móvil: lista de tarjetas. Fila o tarjeta → editor por id. */

type StatusFilter = EditorialStatus | 'all';

const tabLabels: Record<StatusFilter, string> = {
  all: 'Todas',
  draft: 'Borradores',
  'in-review': 'En revisión',
  published: 'Publicadas',
  'changes-requested': 'Cambios pedidos',
  archived: 'Archivadas',
};

const editHref = (c: AdminCompanyVM) => `/admin/companies/${c.id}/edit`;

export function AdminCompanyList({
  items,
  counts,
  q,
  status,
}: {
  items: AdminCompanyVM[];
  counts: Record<StatusFilter, number>;
  q: string;
  status: StatusFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(q);
  const timer = useRef<number | undefined>(undefined);
  /* Último término que escribimos en la URL: su eco al llegar `q` no debe pisar lo que la persona sigue escribiendo. */
  const pushed = useRef(q);

  const cancelSearch = () => window.clearTimeout(timer.current);

  const go = (next: { q: string; status: StatusFilter }) => {
    const term = next.q.trim();
    const params = new URLSearchParams();
    pushed.current = term;
    if (term) params.set('q', term);
    if (next.status !== 'all') params.set('status', next.status);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  /* Atrás y adelante cambian ?q sin pasar por el campo: el campo sigue a la URL. */
  useEffect(() => {
    if (q === pushed.current) return;
    pushed.current = q;
    window.clearTimeout(timer.current);
    setText(q);
  }, [q]);

  /* La búsqueda espera 300 ms tras la última tecla, como en encuestas y cursos. */
  const onSearch = (value: string) => {
    setText(value);
    cancelSearch();
    timer.current = window.setTimeout(() => go({ q: value, status }), 300);
  };

  const onStatus = (value: string) => {
    cancelSearch();
    go({ q: text, status: value as StatusFilter });
  };

  const showAll = () => {
    cancelSearch();
    setText('');
    go({ q: '', status: 'all' });
  };

  const tabs: TabItem[] = [
    { value: 'all', label: tabLabels.all, count: counts.all },
    ...EDITORIAL_STATUSES.map((s) => ({ value: s, label: tabLabels[s], count: counts[s] })),
  ];

  const columns: TableColumn<AdminCompanyVM>[] = [
    {
      key: 'name',
      header: 'Empresa',
      render: (c) => (
        <span className="flex flex-col gap-0.5">
          <Link href={editHref(c)} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
            {c.name}
          </Link>
          <span className="text-sm text-fg-muted">{c.category}</span>
        </span>
      ),
    },
    { key: 'status', header: 'Estado', width: '12rem', render: (c) => <EditorialBadge status={c.status} /> },
    { key: 'reviewed', header: 'Última revisión', width: '10rem', render: (c) => formatDate(c.lastReviewedAt) },
    { key: 'editor', header: 'Editor', render: (c) => c.lastEditor },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="md:flex-1">
          <Field label="Buscar" htmlFor="admin-company-search">
            <Input
              id="admin-company-search"
              type="search"
              icon="search"
              placeholder="Busca por nombre o categoría"
              value={text}
              onChange={(e) => onSearch(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <KeyboardTabs label="Estado editorial" items={tabs} value={status} onChange={onStatus}>
        {items.length === 0 ? (
          <EmptyState
            icon="search-x"
            title="No hay fichas con este filtro"
            description="Cambia la búsqueda o mira todas las fichas."
            action={
              <Button variant="secondary" onClick={showAll}>
                Ver todas las fichas
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-fg-muted" aria-live="polite">
              {items.length === 1 ? '1 ficha' : `${items.length} fichas`}
            </p>
            <div className="hidden md:block">
              <Table columns={columns} rows={items} onRowClick={(c) => router.push(editHref(c))} />
            </div>
            <ul className="flex flex-col gap-3 md:hidden">
              {items.map((c) => (
                <li key={c.id}>
                  <Card elevation="none" padding="var(--space-4)">
                    <div className="flex flex-col gap-3">
                      <EditorialBadge status={c.status} />
                      <div className="flex flex-col gap-1">
                        <Link href={editHref(c)} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                        <span className="text-sm text-fg-muted">{c.category}</span>
                      </div>
                      <p className="text-sm text-fg-muted">
                        Última revisión: {formatDate(c.lastReviewedAt)} · Editor: {c.lastEditor}
                      </p>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        )}
      </KeyboardTabs>
    </div>
  );
}
