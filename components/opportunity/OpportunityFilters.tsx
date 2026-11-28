'use client';

import { useState, type FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button, Field, Input, Select } from '@ds';
import type { OpportunityFilter, OpportunityModality, OpportunityType } from '@/lib/models/opportunity';
import { modalities, modalityLabel, opportunityQuery, typeLabel, types } from './opportunity-labels';

/* Filtros del catálogo (07.1). Viven en la URL (?q=&company=&modality=&type=&saved=1) y los resuelve el servidor: este
   componente solo la actualiza. Los selectores aplican al cambiar; la búsqueda, al enviar. */
export function OpportunityFilters({
  filter,
  saved,
  companies,
}: {
  filter: OpportunityFilter;
  saved: boolean;
  companies: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(filter.q ?? '');

  const go = (patch: Partial<OpportunityFilter>) => {
    router.replace(`${pathname}${opportunityQuery({ ...filter, ...patch, saved })}`, { scroll: false });
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    go({ q: text.trim() || undefined });
  };

  return (
    <div className="flex flex-col gap-4">
      <form role="search" onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 sm:flex-1">
          <Field label="Buscar" htmlFor="opp-q">
            <Input
              id="opp-q"
              type="search"
              icon="search"
              value={text}
              placeholder="Puesto, empresa o ciudad"
              onChange={(e) => setText(e.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Empresa" htmlFor="opp-company">
          <Select
            id="opp-company"
            value={filter.companySlug ?? ''}
            options={[{ value: '', label: 'Todas las empresas' }, ...companies.map((c) => ({ value: c.slug, label: c.name }))]}
            onChange={(e) => go({ companySlug: e.target.value || undefined })}
          />
        </Field>
        <Field label="Modalidad" htmlFor="opp-modality">
          <Select
            id="opp-modality"
            value={filter.modality ?? ''}
            options={[{ value: '', label: 'Todas las modalidades' }, ...modalities.map((m) => ({ value: m, label: modalityLabel[m] }))]}
            onChange={(e) => go({ modality: (e.target.value || undefined) as OpportunityModality | undefined })}
          />
        </Field>
        <Field label="Tipo" htmlFor="opp-type">
          <Select
            id="opp-type"
            value={filter.type ?? ''}
            options={[{ value: '', label: 'Todos los tipos' }, ...types.map((t) => ({ value: t, label: typeLabel[t] }))]}
            onChange={(e) => go({ type: (e.target.value || undefined) as OpportunityType | undefined })}
          />
        </Field>
      </div>
    </div>
  );
}
