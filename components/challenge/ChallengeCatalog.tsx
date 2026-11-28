'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button, Field, Input, Select, Tag } from '@ds';
import { StatusBadge } from '@/components/StatusBadge';
import type { ChallengeKind, ChallengeVM } from '@/lib/models/challenge';
import { ChallengeCard } from './ChallengeCard';
import { MiniprojectCard } from './MiniprojectCard';
import { companyOptions } from './challenge-labels';
import { effectiveParticipation, useParticipationOverrides } from './challenge-store';

const copy = {
  challenge: { search: 'Buscar challenge', noun: ['challenge', 'challenges'], empty: 'No hay challenges con esos filtros.' },
  miniproject: { search: 'Buscar miniproyecto', noun: ['miniproyecto', 'miniproyectos'], empty: 'No hay miniproyectos con esos filtros.' },
} as const;

/* Catálogo de challenges (ficha 16) y de miniproyectos (ficha 19). Búsqueda y empresa viven en la URL (?q=&company=); la página
   valida la empresa contra las publicadas y pasa `company` ya resuelta. "Mi progreso" filtra en el navegador por la participación
   que ve la persona. Un miniproyecto no lleva portada de color: se distingue de un challenge de un vistazo. */
export function ChallengeCatalog({
  kind,
  items,
  total,
  allItems,
  company,
  q,
  context,
  userId,
}: {
  kind: ChallengeKind;
  items: ChallengeVM[];
  total: number;
  /* Sin filtrar: de aquí salen las empresas del selector. */
  allItems: ChallengeVM[];
  /* Empresa del filtro, ya validada. Puede no tener registros: entonces la plantilla sale vacía. */
  company?: { slug: string; name: string };
  q: string;
  /* Frase de contexto de la banda bajo los filtros. */
  context: string;
  userId?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const overrides = useParticipationOverrides(userId);
  const [text, setText] = useState(q);
  const [progress, setProgress] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const go = (nextQ: string, nextCompany?: string) => {
    const params = new URLSearchParams();
    if (nextQ) params.set('q', nextQ);
    if (nextCompany) params.set('company', nextCompany);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  /* El texto espera 300 ms tras la última tecla, como el directorio de empresas. */
  const onText = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(value.trim(), company?.slug), 300);
  };

  const clear = () => {
    clearTimeout(timer.current);
    setText('');
    setProgress(false);
    go('');
  };

  const isStarted = (item: ChallengeVM) => effectiveParticipation(item.participation, overrides, item.slug) !== 'none';
  const shown = kind === 'miniproject' && progress ? items.filter(isStarted) : items;
  const labels = copy[kind];
  const count = `Mostrando ${shown.length} de ${total} ${total === 1 ? labels.noun[0] : labels.noun[1]}`;

  /* La empresa elegida sale en el selector aunque aún no tenga registros. */
  const options = companyOptions(allItems);
  if (company && !options.some((o) => o.value === company.slug)) options.push({ value: company.slug, label: company.name });

  const anyStarted = allItems.some(isStarted);
  const emptyText =
    progress && !anyStarted
      ? 'Todavía no has empezado ningún miniproyecto.'
      : company && !q && !progress
        ? `${company.name} no tiene ${labels.noun[1]} publicados todavía.`
        : labels.empty;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-4 md:w-full md:max-w-3xl md:flex-row md:items-end">
          <div className="md:flex-1">
            <Input
              type="search"
              icon="search"
              placeholder={labels.search}
              aria-label={labels.search}
              value={text}
              onChange={(e) => onText(e.target.value)}
            />
          </div>
          <div className="md:w-64">
            <Field label="Empresa" htmlFor={`${kind}-company`}>
              <Select
                id={`${kind}-company`}
                value={company?.slug ?? ''}
                options={[{ value: '', label: 'Todas las empresas' }, ...options]}
                onChange={(e) => go(text.trim(), e.target.value || undefined)}
              />
            </Field>
          </div>
        </div>
        {kind === 'miniproject' ? (
          <Tag variant="filter" selected={progress} onClick={() => setProgress((p) => !p)}>
            Mi progreso
          </Tag>
        ) : null}
      </div>

      <div className="flex flex-col gap-1 rounded-control bg-surface-sunken px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone="neutral">Ejemplo</StatusBadge>
          <p className="text-fg-body">{context}</p>
        </div>
        <p aria-live="polite" className="text-fg-muted">
          {count}
        </p>
      </div>

      {shown.length > 0 ? (
        <>
          <h2 className="sr-only">Resultados</h2>
          <div className="grid gap-[21px] min-[651px]:grid-cols-2 min-[901px]:grid-cols-3">
            {shown.map((item, index) =>
              kind === 'miniproject' ? (
                <MiniprojectCard key={item.id} project={item} started={isStarted(item)} />
              ) : (
                <ChallengeCard key={item.id} challenge={item} index={index} started={isStarted(item)} />
              ),
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-fg-body">{emptyText}</p>
          {progress && !anyStarted ? (
            <Button variant="ghost" icon="x" className="-ml-4" onClick={() => setProgress(false)}>
              Ver todos
            </Button>
          ) : (
            <Button variant="ghost" icon="x" className="-ml-4" onClick={clear}>
              Limpiar filtros
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
