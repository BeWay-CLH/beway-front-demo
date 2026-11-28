'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Field, Input, type TabItem } from '@ds';
import { KeyboardTabs } from '@/components/tabs/KeyboardTabs';

/* Filtros de los listados de Admin CLH: búsqueda (?q=) y estado (?status=) viven en la URL y el servidor filtra y cuenta,
   como en las fichas (F-02). Este componente solo escribe la URL. Sin `search`, no hay campo de búsqueda. */

/* Pestañas con contador a partir de las etiquetas del listado y los contadores del servidor. */
export const tabsOf = (labels: Record<string, string>, counts: Record<string, number>): TabItem[] =>
  Object.keys(labels).map((value) => ({ value, label: labels[value], count: counts[value] }));

export function AdminFilterBar({
  label,
  tabs,
  status,
  q,
  search,
  children,
}: {
  label: string;
  tabs: TabItem[];
  status: string;
  q: string;
  search?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(q);
  const timer = useRef<number | undefined>(undefined);
  /* Último término que escribimos en la URL: su eco al llegar `q` no debe pisar lo que la persona sigue escribiendo. */
  const pushed = useRef(q);

  const go = (next: { q: string; status: string }) => {
    const params = new URLSearchParams();
    pushed.current = next.q;
    if (next.q) params.set('q', next.q);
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

  /* La búsqueda espera 300 ms tras la última tecla, como en las fichas. */
  const onSearch = (value: string) => {
    setText(value);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => go({ q: value.trim(), status }), 300);
  };

  const onStatus = (value: string) => {
    window.clearTimeout(timer.current);
    go({ q: text.trim(), status: value });
  };

  return (
    <div className="flex flex-col gap-6">
      {search ? (
        <Field label="Buscar" htmlFor="admin-search">
          <Input id="admin-search" type="search" icon="search" placeholder={search} value={text} onChange={(e) => onSearch(e.target.value)} />
        </Field>
      ) : null}
      <KeyboardTabs label={label} items={tabs} value={status} onChange={onStatus}>
        {children}
      </KeyboardTabs>
    </div>
  );
}
