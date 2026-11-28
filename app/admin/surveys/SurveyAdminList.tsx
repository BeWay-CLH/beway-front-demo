'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button, Card, EmptyState, Field, Input, Select, Table, type TableColumn, type TabItem } from '@ds';
import { SurveyStatusBadge } from '@/components/survey/editor/SurveyStatusBadge';
import { KeyboardTabs } from '@/components/tabs/KeyboardTabs';
import { formatCount, formatDate } from '@/lib/format';
import { type PublisherVM, type SurveyAdminRowVM, type SurveyAdminStatus, SURVEY_ADMIN_STATUSES } from '@/lib/models/survey-admin';

/* Listado de encuestas (F-05). La búsqueda, la empresa y el estado viven en la URL (?q=&company=&status=) y los resuelve el
   servidor; este componente solo los actualiza. Escritorio: `Table`. Móvil: lista de tarjetas. Fila o tarjeta → editor. */

type StatusFilter = SurveyAdminStatus | 'all';

const tabLabels: Record<StatusFilter, string> = {
  all: 'Todas',
  draft: 'Borradores',
  published: 'Publicadas',
  closed: 'Cerradas',
};

const editHref = (s: SurveyAdminRowVM) => `/admin/surveys/${s.id}/edit`;

/* "Abre el 5 oct 2026 · Cierra el 20 nov 2026"; sin fechas, un guion. */
function datesOf(s: SurveyAdminRowVM) {
  const parts = [s.opensAt && `Abre el ${formatDate(s.opensAt)}`, s.closesAt && `Cierra el ${formatDate(s.closesAt)}`].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : '—';
}

export function SurveyAdminList({
  items,
  counts,
  publishers,
  q,
  status,
  company,
}: {
  items: SurveyAdminRowVM[];
  counts: Record<StatusFilter, number>;
  publishers: PublisherVM[];
  q: string;
  status: StatusFilter;
  company: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(q);
  const timer = useRef<number | undefined>(undefined);
  /* Último término que escribimos en la URL: su eco al llegar `q` no debe pisar lo que la persona sigue escribiendo. */
  const pushed = useRef(q);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (next: { q: string; status: StatusFilter; company: string }) => {
    const term = next.q.trim();
    const params = new URLSearchParams();
    pushed.current = term;
    if (term) params.set('q', term);
    if (next.status !== 'all') params.set('status', next.status);
    if (next.company) params.set('company', next.company);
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

  /* La búsqueda espera 300 ms tras la última tecla, como en el resto de catálogos. */
  const onSearch = (value: string) => {
    setText(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go({ q: value, status, company }), 300);
  };

  const onStatus = (value: string) => {
    window.clearTimeout(timer.current);
    go({ q: text, status: value as StatusFilter, company });
  };

  const onCompany = (value: string) => {
    window.clearTimeout(timer.current);
    go({ q: text, status, company: value });
  };

  const showAll = () => {
    window.clearTimeout(timer.current);
    setText('');
    go({ q: '', status: 'all', company: '' });
  };

  const tabs: TabItem[] = [
    { value: 'all', label: tabLabels.all, count: counts.all },
    ...SURVEY_ADMIN_STATUSES.map((s) => ({ value: s, label: tabLabels[s], count: counts[s] })),
  ];

  const columns: TableColumn<SurveyAdminRowVM>[] = [
    {
      key: 'title',
      header: 'Encuesta',
      render: (s) => (
        <Link href={editHref(s)} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
          {s.title}
        </Link>
      ),
    },
    { key: 'publisher', header: 'Empresa', width: '14rem', render: (s) => s.publisher.name },
    { key: 'status', header: 'Estado', width: '11rem', render: (s) => <SurveyStatusBadge status={s.status} /> },
    { key: 'dates', header: 'Fechas', width: '16rem', render: (s) => datesOf(s) },
    { key: 'responses', header: 'Respuestas (ejemplo)', width: '10rem', align: 'right', render: (s) => formatCount(s.responses) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="md:flex-1">
          <Field label="Buscar" htmlFor="admin-survey-search">
            <Input
              id="admin-survey-search"
              type="search"
              icon="search"
              placeholder="Busca por título o empresa"
              value={text}
              onChange={(e) => onSearch(e.target.value)}
            />
          </Field>
        </div>
        <div className="md:w-64">
          <Field label="Empresa" htmlFor="admin-survey-company">
            <Select
              id="admin-survey-company"
              value={company}
              options={[{ value: '', label: 'Todas las empresas' }, ...publishers.map((p) => ({ value: p.id, label: p.name }))]}
              onChange={(e) => onCompany(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <KeyboardTabs label="Estado de la encuesta" items={tabs} value={status} onChange={onStatus}>
        {items.length === 0 ? (
          <EmptyState
            icon="search-x"
            title="No hay encuestas con este filtro"
            description="Cambia la búsqueda o mira todas las encuestas."
            action={
              <Button variant="secondary" onClick={showAll}>
                Ver todas las encuestas
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-fg-muted" aria-live="polite">
              {items.length === 1 ? '1 encuesta' : `${items.length} encuestas`}
            </p>
            <div className="hidden md:block">
              <Table columns={columns} rows={items} />
            </div>
            <ul className="flex flex-col gap-3 md:hidden">
              {items.map((s) => (
                <li key={s.id}>
                  <Card elevation="none" padding="var(--space-4)">
                    <div className="flex flex-col gap-3">
                      <SurveyStatusBadge status={s.status} />
                      <div className="flex flex-col gap-1">
                        <Link href={editHref(s)} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
                          {s.title}
                        </Link>
                        <span className="text-sm text-fg-muted">{s.publisher.name}</span>
                      </div>
                      <p className="text-sm text-fg-muted">
                        {datesOf(s)} · Respuestas (ejemplo): {formatCount(s.responses)}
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
