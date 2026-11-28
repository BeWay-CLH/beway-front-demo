'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button, EmptyState, Field, Input, Select } from '@ds';
import { KeyboardTabs } from '@/components/tabs/KeyboardTabs';
import type { CourseCardVM, CourseCompanyVM } from '@/lib/models/course';
import { CourseCard } from './CourseCard';
import { learningOf } from './course-labels';
import { useDoneLessons } from './course-store';

type Tab = 'todas' | 'en-curso' | 'completadas';

/* Catálogo de certificaciones (fichas 11 y 12). La búsqueda y la empresa van en la URL (?q=, ?company=) y las resuelve el
   servidor. Las pestañas y el progreso se calculan aquí: lo marcado en esta sesión cuenta como progreso (DEC-046). */
export function CourseCatalog({
  userId,
  courses,
  companies,
  query,
  company,
}: {
  userId: string;
  courses: CourseCardVM[];
  companies: CourseCompanyVM[];
  query: string;
  company: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(query);
  const [tab, setTab] = useState<Tab>('todas');
  const doneByCourse = useDoneLessons(userId);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const items = courses.map((course) => ({
    course,
    learning: learningOf(course.progress, doneByCourse[course.slug] ?? []),
  }));
  const inProgress = items.filter((i) => i.learning?.state === 'in-progress');
  const completed = items.filter((i) => i.learning?.state === 'completed');
  const shown = tab === 'en-curso' ? inProgress : tab === 'completadas' ? completed : items;
  /* Con los filtros de la URL, no con el texto escrito: la lista y el vacío siempre son los del servidor. */
  const filtered = query !== '' || company !== '';

  const go = (next: { q?: string; company?: string }) => {
    const params = new URLSearchParams();
    if (next.q) params.set('q', next.q);
    if (next.company) params.set('company', next.company);
    const search = params.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  /* Espera a que la persona deje de escribir: una petición al servidor por pausa, no por tecla. */
  const search = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ q: value, company }), 300);
  };

  const reset = () => {
    clearTimeout(timer.current);
    setText('');
    setTab('todas');
    go({});
  };

  const empty = filtered
    ? { icon: 'search', title: 'Tu próximo aprendizaje está por descubrir.', description: 'No hay certificaciones con esa búsqueda o empresa. Prueba con otras palabras o quita el filtro.' }
    : tab === 'en-curso'
      ? { icon: 'graduation-cap', title: 'Todavía no tienes certificaciones en curso.', description: 'Cuando empieces una, la verás aquí con tu progreso.' }
      : tab === 'completadas'
        ? { icon: 'graduation-cap', title: 'Todavía no has completado ninguna.', description: 'Los programas que termines aparecerán aquí.' }
        : { icon: 'graduation-cap', title: 'No hay certificaciones todavía.', description: 'Vuelve pronto: las empresas van publicando programas.' };

  return (
    <>
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="eyebrow text-fg-muted">APRENDE, PRACTICA, AVANZA</p>
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Aprende de quienes lo hacen.</h1>
          <p className="text-fg-muted">
            Programas de las empresas del ecosistema. Elige uno, sigue sus bloques y revisa su acreditación al terminar.
          </p>
        </div>
        <Button variant="ghost" iconAfter="arrow-right" onClick={() => setTab('en-curso')} className="self-start md:self-auto">
          Mi progreso
        </Button>
      </header>

      <div className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="md:w-96">
            <Field label="Buscar certificación" htmlFor="course-search">
              <Input
                id="course-search"
                type="search"
                icon="search"
                placeholder="Tema o empresa"
                value={text}
                onChange={(e) => search(e.target.value)}
              />
            </Field>
          </div>
          <div className="md:w-64">
            <Field label="Empresa" htmlFor="course-company">
              <Select
                id="course-company"
                value={company}
                options={[{ value: '', label: 'Todas las empresas' }, ...companies.map((c) => ({ value: c.slug, label: c.name }))]}
                onChange={(e) => {
                  clearTimeout(timer.current);
                  go({ q: text, company: e.target.value });
                }}
              />
            </Field>
          </div>
        </div>

        <KeyboardTabs
          label="Estado de tus certificaciones"
          value={tab}
          onChange={(v) => setTab(v as Tab)}
          items={[
            { value: 'todas', label: 'Todas', count: items.length },
            { value: 'en-curso', label: 'En curso', count: inProgress.length },
            { value: 'completadas', label: 'Completadas', count: completed.length },
          ]}
        >
          <div className="flex flex-col gap-6">
            <p className="text-sm text-fg-muted" aria-live="polite">
              {`Mostrando ${shown.length} de ${items.length} ${items.length === 1 ? 'certificación' : 'certificaciones'}`}
            </p>
            {shown.length > 0 ? (
              <>
                <h2 className="sr-only">Certificaciones</h2>
                <ul className="grid gap-[21px] min-[651px]:grid-cols-2 min-[1151px]:grid-cols-3">
                  {shown.map(({ course, learning }) => (
                    <CourseCard key={course.id} course={course} learning={learning} />
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState
                icon={empty.icon}
                title={empty.title}
                description={empty.description}
                action={
                  <Button variant="outline" onClick={reset}>
                    Explorar certificaciones
                  </Button>
                }
              />
            )}
          </div>
        </KeyboardTabs>
      </div>
    </>
  );
}
