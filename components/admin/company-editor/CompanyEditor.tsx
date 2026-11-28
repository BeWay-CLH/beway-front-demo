'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, useTransition } from 'react';
import { Alert, Breadcrumbs, Button, Dialog, StepNav } from '@ds';
import { ModuleView } from '@/components/company/CompanyModules';
import { EditorialBadge } from '@/components/admin/editorial';
import { SimulationNotice } from '@/components/SimulationNotice';
import { ModuleForm } from './ModuleForm';
import { formatDate } from '@/lib/format';
import type { CompanyModuleVM } from '@/lib/models/company';
import { type CompanyEditorVM, MODULE_TITLES, moduleErrors } from '@/lib/models/editorial';

/* Editor de una ficha (F-03). Lo usa Admin CLH (`scope="admin"`) y, después, el Company Portal (`scope="company"`), que
   solo cambia lo que enseña del estado editorial. Las acciones llegan por props desde la página: el editor no
   decide quién puede escribir. Columna de módulos, formulario del módulo y vista previa pública con los cambios sin guardar.
   Todas las escrituras son simulaciones (DEC-006): el "guardado" dura lo que la pantalla. */

type Props = {
  company: CompanyEditorVM;
  scope: 'admin' | 'company';
  onSave: (companyId: string, modules: CompanyModuleVM[]) => Promise<unknown>;
  onSend: (companyId: string) => Promise<unknown>;
};

const hasContent = (m: CompanyModuleVM) => Boolean(m.body?.trim()) || (m.items?.length ?? 0) > 0;

/* Estados en los que no se envía a revisión, con la frase que lo explica. */
const SEND_BLOCKED: Partial<Record<CompanyEditorVM['status'], string>> = {
  'in-review': 'Esta ficha ya está en revisión.',
  archived: 'Las fichas archivadas no se envían a revisión.',
};

export function CompanyEditor({ company, scope, onSave, onSend }: Props) {
  const [saved, setSaved] = useState<CompanyModuleVM[]>(company.modules);
  const [modules, setModules] = useState<CompanyModuleVM[]>(company.modules);
  const [active, setActive] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();
  const dismiss = useCallback(() => setNotice(undefined), []);

  const dirty = JSON.stringify(modules) !== JSON.stringify(saved);
  const errors = moduleErrors(modules);
  const current = modules[active];
  /* Sin cambios, los errores se ven siempre (son los de la ficha guardada). Con cambios, solo tras intentar guardar. */
  const showingErrors = showErrors || !dirty;
  const blocked = SEND_BLOCKED[company.status];
  const canSend = !blocked && !dirty && errors.length === 0;
  const hint =
    blocked ??
    (showingErrors && errors.length > 0
      ? 'Corrige los campos marcados antes de guardar o enviar.'
      : dirty
        ? 'Guarda el borrador antes de enviarlo a revisión.'
        : undefined);

  /* Recargar o cerrar la pestaña descartaría los cambios; las navegaciones internas no se interceptan (basta para la demo). */
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (next: CompanyModuleVM) => setModules((prev) => prev.map((m, i) => (i === active ? next : m)));

  const save = () => {
    setShowErrors(true);
    if (errors.length > 0) return;
    startTransition(async () => {
      await onSave(company.id, modules);
      setSaved(modules);
      setNotice('No hemos guardado el borrador. En la demo, los cambios solo se ven en esta pantalla.');
    });
  };

  const send = () => {
    startTransition(async () => {
      await onSend(company.id);
      setSendOpen(false);
      setNotice('No hemos enviado la ficha a revisión. En la demo, el estado editorial no cambia.');
    });
  };

  const crumbs =
    scope === 'admin'
      ? [{ label: 'Panel', href: '/admin/dashboard' }, { label: 'Fichas', href: '/admin/companies' }, { label: company.name }]
      : [{ label: company.name }];

  const noPublicPage = company.status === 'draft' || company.status === 'archived';
  const publicHref = `/companies/${company.slug}`;

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs aria-label="Ruta de navegación" items={crumbs} />

      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{company.name}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
          {scope === 'admin' ? <EditorialBadge status={company.status} /> : null}
          <span>Última revisión: {formatDate(company.lastReviewedAt)}</span>
          {scope === 'admin' ? <span>Último cambio: {company.lastEditor}</span> : null}
        </p>
      </header>

      {scope === 'admin' && company.changesRequest ? (
        <Alert tone="warning" title="Cambios pedidos">
          {`Pedidos el ${formatDate(company.changesRequest.at)}: ${company.changesRequest.comment}`}
        </Alert>
      ) : null}

      <div className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1 text-sm text-fg-muted">
          <p aria-live="polite">{dirty ? 'Cambios sin guardar.' : 'Sin cambios.'}</p>
          {hint ? <p>{hint}</p> : null}
          {noPublicPage ? <p id="public-page-hint">Sin página pública: la ficha no está publicada.</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={!dirty || pending} onClick={save}>
            Guardar borrador
          </Button>
          <Button variant="secondary" disabled={!canSend || pending} onClick={() => setSendOpen(true)}>
            Enviar a revisión
          </Button>
          {noPublicPage ? (
            <Button variant="outline" disabled aria-describedby="public-page-hint">
              Ver ficha pública
            </Button>
          ) : (
            <Button variant="outline" as={Link} href={publicHref} iconAfter="arrow-right">
              Ver ficha pública
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)_minmax(0,22rem)] lg:items-start lg:gap-8">
        <div>
          <StepNav
            title="Módulos"
            width="100%"
            steps={modules.map((m) => ({ label: MODULE_TITLES[m.kind], hint: hasContent(m) ? 'Con contenido' : 'Vacío' }))}
            current={active}
            completed={modules.flatMap((m, i) => (hasContent(m) ? [i] : []))}
            onSelect={setActive}
          />
        </div>

        <section aria-labelledby="module-title" className="flex min-w-0 flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-5 md:p-6">
          <h2 id="module-title" className="text-h3 font-heading text-fg-heading">
            {MODULE_TITLES[current.kind]}
          </h2>
          {showingErrors && errors.length > 0 ? (
            <Alert tone="danger" title="Revisa los campos marcados">
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {errors.map((e, i) => (
                  <li key={i}>{`${MODULE_TITLES[e.kind]}: ${e.message}`}</li>
                ))}
              </ul>
            </Alert>
          ) : null}
          <ModuleForm
            module={current}
            errors={showingErrors ? errors.filter((e) => e.kind === current.kind) : []}
            onChange={update}
          />
        </section>

        <aside aria-labelledby="preview-title" className="flex min-w-0 flex-col gap-4">
          <h2 id="preview-title" className="text-h3 font-heading text-fg-heading">
            Vista previa pública
          </h2>
          <p className="text-sm text-fg-muted">Así se ve la ficha con lo que hay en el editor, también sin guardar.</p>
          <div className="flex flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-5">
            <div className="flex flex-col gap-1">
              <p className="font-heading text-h3 text-fg-heading">{company.name}</p>
              <p className="text-sm text-fg-muted">{company.category}</p>
              <p className="text-fg-body">{company.description}</p>
            </div>
            {modules.filter(hasContent).map((m) => (
              <div key={m.kind} className="flex flex-col gap-4 border-t border-line-subtle pt-6">
                <h3 className="font-heading font-semibold text-fg-heading">{MODULE_TITLES[m.kind]}</h3>
                <ModuleView module={m} />
              </div>
            ))}
            {modules.some(hasContent) ? null : <p className="text-fg-muted">Esta ficha todavía no tiene contenido público.</p>}
          </div>
        </aside>
      </div>

      <Dialog
        open={sendOpen}
        title="Enviar a revisión"
        description="El equipo de CLH revisará esta versión antes de publicarla. El público no verá cambios hasta que se publiquen."
        onClose={() => setSendOpen(false)}
        width={480}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setSendOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" variant="primary" disabled={pending} onClick={send}>
              Enviar a revisión
            </Button>
          </>
        }
      />

      {notice ? <SimulationNotice message={notice} onDismiss={dismiss} /> : null}
    </div>
  );
}
