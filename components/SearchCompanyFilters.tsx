'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Field, Input, Select } from '@ds';

type Filter = { q?: string; company?: string };

/* Buscador y selector de empresa de un catálogo (encuestas, comunidad). Viven en la URL (?q=&company=) y los resuelve el servidor;
   este componente solo la actualiza. La búsqueda espera 300 ms tras la última tecla para no pedir la página en cada letra.
   `idPrefix` separa los ids de cada pantalla (`<idPrefix>-search`, `<idPrefix>-company`). */
export function SearchCompanyFilters({
  filter,
  companies,
  idPrefix,
  placeholder,
}: {
  filter: Filter;
  companies: { slug: string; name: string }[];
  idPrefix: string;
  placeholder: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchId = `${idPrefix}-search`;
  const [text, setText] = useState(filter.q ?? '');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /* La URL manda cuando la búsqueda no tiene foco (atrás, adelante, "Limpiar filtros"). Mientras se escribe no se toca el texto. */
  useEffect(() => {
    if (document.activeElement?.id === searchId) return;
    window.clearTimeout(timer.current);
    setText(filter.q ?? '');
  }, [filter.q, searchId]);

  const go = (next: Filter) => {
    const params = new URLSearchParams();
    if (next.q?.trim()) params.set('q', next.q.trim());
    if (next.company) params.set('company', next.company);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const onSearch = (value: string) => {
    setText(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go({ q: value, company: filter.company }), 300);
  };

  const onCompany = (company: string) => {
    window.clearTimeout(timer.current);
    go({ q: text, company });
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end">
      <div className="md:flex-1">
        <Field label="Buscar" htmlFor={searchId}>
          <Input id={searchId} type="search" icon="search" placeholder={placeholder} value={text} onChange={(e) => onSearch(e.target.value)} />
        </Field>
      </div>
      <div className="md:w-64">
        <Field label="Empresa" htmlFor={`${idPrefix}-company`}>
          <Select
            id={`${idPrefix}-company`}
            value={filter.company ?? ''}
            options={[{ value: '', label: 'Todas las empresas' }, ...companies.map((c) => ({ value: c.slug, label: c.name }))]}
            onChange={(e) => onCompany(e.target.value)}
          />
        </Field>
      </div>
    </div>
  );
}
