'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button, Card, EmptyState, Field, Input, Select, Table, type TableColumn, type TabItem } from '@ds';
import { formatLabel } from '@/components/course/course-labels';
import { CourseStatusBadge } from '@/components/course/editor/CourseStatusBadge';
import { KeyboardTabs } from '@/components/tabs/KeyboardTabs';
import { formatDate } from '@/lib/format';
import { type CourseAdminRowVM, type CourseAdminStatus, COURSE_ADMIN_STATUSES, type CoursePublisherVM } from '@/lib/models/course-admin';

/* Listado de cursos (F-06). La búsqueda, la empresa (slug, como el catálogo) y el estado viven en la URL (?q=&company=&status=)
   y los resuelve el servidor; este componente solo los actualiza. Escritorio: `Table`. Móvil: lista de tarjetas. */

type StatusFilter = CourseAdminStatus | 'all';

const tabLabels: Record<StatusFilter, string> = {
  all: 'Todos',
  draft: 'Borradores',
  published: 'Publicados',
  closed: 'Cerrados',
};

const editHref = (c: CourseAdminRowVM) => `/admin/courses/${c.id}/edit`;
const startText = (c: CourseAdminRowVM) => (c.startsAt ? formatDate(c.startsAt) : '—');

export function CourseAdminList({
  items,
  counts,
  publishers,
  q,
  status,
  company,
}: {
  items: CourseAdminRowVM[];
  counts: Record<StatusFilter, number>;
  publishers: CoursePublisherVM[];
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
    ...COURSE_ADMIN_STATUSES.map((s) => ({ value: s, label: tabLabels[s], count: counts[s] })),
  ];

  const columns: TableColumn<CourseAdminRowVM>[] = [
    {
      key: 'title',
      header: 'Curso',
      render: (c) => (
        <Link href={editHref(c)} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
          {c.title}
        </Link>
      ),
    },
    { key: 'company', header: 'Empresa', width: '14rem', render: (c) => c.company },
    { key: 'format', header: 'Formato', width: '8rem', render: (c) => formatLabel[c.format] },
    { key: 'status', header: 'Estado', width: '11rem', render: (c) => <CourseStatusBadge status={c.status} /> },
    { key: 'start', header: 'Empieza', width: '9rem', render: (c) => startText(c) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="md:flex-1">
          <Field label="Buscar" htmlFor="admin-course-search">
            <Input
              id="admin-course-search"
              type="search"
              icon="search"
              placeholder="Busca por título o empresa"
              value={text}
              onChange={(e) => onSearch(e.target.value)}
            />
          </Field>
        </div>
        <div className="md:w-64">
          <Field label="Empresa" htmlFor="admin-course-company">
            <Select
              id="admin-course-company"
              value={company}
              options={[{ value: '', label: 'Todas las empresas' }, ...publishers.map((p) => ({ value: p.slug, label: p.name }))]}
              onChange={(e) => onCompany(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <KeyboardTabs label="Estado del curso" items={tabs} value={status} onChange={onStatus}>
        {items.length === 0 ? (
          <EmptyState
            icon="search-x"
            title="No hay cursos con este filtro"
            description="Cambia la búsqueda o mira todos los cursos."
            action={
              <Button variant="secondary" onClick={showAll}>
                Ver todos los cursos
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-fg-muted" aria-live="polite">
              {items.length === 1 ? '1 curso' : `${items.length} cursos`}
            </p>
            <div className="hidden md:block">
              <Table columns={columns} rows={items} />
            </div>
            <ul className="flex flex-col gap-3 md:hidden">
              {items.map((c) => (
                <li key={c.id}>
                  <Card elevation="none" padding="var(--space-4)">
                    <div className="flex flex-col gap-3">
                      <CourseStatusBadge status={c.status} />
                      <div className="flex flex-col gap-1">
                        <Link href={editHref(c)} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
                          {c.title}
                        </Link>
                        <span className="text-sm text-fg-muted">{c.company}</span>
                      </div>
                      <p className="text-sm text-fg-muted">
                        {formatLabel[c.format]} · Empieza: {startText(c)}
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
