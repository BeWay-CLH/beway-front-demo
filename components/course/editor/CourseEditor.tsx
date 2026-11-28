'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { Alert, Breadcrumbs, Button, StepNav } from '@ds';
import { ActionDialog } from '@/components/admin-g/ActionDialog';
import { CourseCard } from '@/components/course/CourseCard';
import { SimulationNotice } from '@/components/SimulationNotice';
import type { CourseCardVM } from '@/lib/models/course';
import { type CourseAdminDetailVM, type CourseAdminError, courseErrors } from '@/lib/models/course-admin';
import { COURSE_SECTIONS, CourseSection, type CourseScope } from './CourseSections';
import { CourseStatusBadge } from './CourseStatusBadge';

/* Editor de curso (F-06, BE-019). Lo usa Admin CLH (`scope.kind === 'admin'`, elige empresa) y, después, el Company Portal
   (`scope.kind === 'company'`, empresa fijada). Columna de apartados, formulario del apartado activo, vista previa con la
   tarjeta que ve Talent y ActionDialog para publicar y cerrar. Las acciones llegan por props: el editor no decide quién escribe.
   Un error de la acción se muestra en el editor o en el diálogo sin perder los cambios. Todas las escrituras son simulaciones
   (DEC-006). */

type Props = {
  course: CourseAdminDetailVM;
  scope: CourseScope;
  onSave: (course: CourseAdminDetailVM) => Promise<unknown>;
  onPublish: (course: CourseAdminDetailVM) => Promise<unknown>;
  onClose: (courseId: string) => Promise<unknown>;
};

/* Motivos que devuelven las acciones (lib/actions/course-admin.ts). Cualquier otro error, o uno que Next oculta en producción,
   se dice en genérico. */
const reasons: Record<string, string> = {
  'not-found': 'No encontramos este curso. Quizá ya no existe.',
  conflict: 'El estado del curso ha cambiado. Recarga la pantalla para verlo.',
  'invalid-course': 'Revisa los campos marcados antes de guardar.',
  forbidden: 'Tu cuenta no puede editar cursos.',
};

const reasonError = (e: unknown) =>
  new Error(reasons[e instanceof Error ? e.message : ''] ?? 'No hemos podido completar la acción. Inténtalo otra vez.');

/* ActionDialog solo traduce sus propios códigos: el motivo se muestra aquí, en el editor. El código 'reason-required' hace que
   el diálogo se cierre sin texto propio. */
const failsIn = (set: (message: string) => void, close: () => void) => (e: unknown) => {
  close();
  set(reasonError(e).message);
  throw new Error('reason-required');
};

export function CourseEditor({ course, scope, onSave, onPublish, onClose }: Props) {
  const [saved, setSaved] = useState(course);
  const [draft, setDraft] = useState(course);
  const [active, setActive] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [dialog, setDialog] = useState<'publish' | 'close'>();
  const [failure, setFailure] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();
  const dismiss = useCallback(() => setNotice(undefined), []);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const errors = courseErrors(draft);
  /* Sin cambios, los errores son los de lo guardado. Un curso nuevo no grita antes de escribir nada. */
  const shown: CourseAdminError[] = dirty || showErrors ? errors : [];
  const canPublish = draft.status === 'draft' && !dirty && errors.length === 0;
  const canClose = draft.status === 'published' && !dirty;
  const hint = dirty
    ? errors.length > 0
      ? 'Corrige los campos marcados antes de guardar.'
      : 'Guarda los cambios antes de publicarlo o cerrarlo.'
    : undefined;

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

  const update = (patch: Partial<CourseAdminDetailVM>) => setDraft((d) => ({ ...d, ...patch }));

  const steps = COURSE_SECTIONS.map((s) => ({
    label: s.label,
    hint: shown.some((e) => s.owns(e.key)) ? 'Revisa los campos' : undefined,
  }));
  /* Un apartado sin errores cuenta como hecho: la barra del rail mide lo que ya cumple. */
  const completed = COURSE_SECTIONS.flatMap((s, i) => (errors.some((e) => s.owns(e.key)) ? [] : [i]));

  const save = () => {
    setShowErrors(true);
    if (errors.length > 0) return;
    setFailure(undefined);
    startTransition(async () => {
      try {
        await onSave(draft);
        setSaved(draft);
        setNotice('No hemos guardado los cambios. En la demo, solo se ven en esta pantalla.');
      } catch (e) {
        setFailure(reasonError(e).message);
      }
    });
  };

  const crumbs =
    scope.kind === 'admin'
      ? [{ label: 'Panel', href: '/admin/dashboard' }, { label: 'Cursos', href: '/admin/courses' }, { label: draft.title.trim() || 'Nuevo curso' }]
      : [{ label: scope.company.name }];

  /* La tarjeta de Talent, con los datos del borrador. Estado: "Próximo" salvo cerrado, porque la fecha de inicio la decide Talent. */
  const providerName = scope.kind === 'admin' ? scope.companies.find((c) => c.slug === draft.companySlug)?.name : scope.company.name;
  const preview: CourseCardVM = {
    id: draft.id,
    slug: draft.id,
    title: draft.title.trim() || 'Sin título',
    summary: draft.summary.trim() || 'Sin resumen',
    provider: providerName ?? 'Sin empresa',
    companySlug: draft.companySlug,
    cover: draft.cover,
    format: draft.format,
    durationLabel: draft.durationLabel.trim() || 'Sin duración',
    level: draft.level,
    status: draft.status === 'closed' ? 'closed' : 'upcoming',
    startsAt: draft.startsAt,
    topics: draft.topics,
    grantsCredential: draft.grantsCredential,
  };

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs aria-label="Ruta de navegación" items={crumbs} />

      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{draft.title.trim() || 'Nuevo curso'}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
          <CourseStatusBadge status={draft.status} />
        </p>
      </header>

      <div className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1 text-sm text-fg-muted">
          <p aria-live="polite">{dirty ? 'Cambios sin guardar.' : 'Sin cambios.'}</p>
          {hint ? <p>{hint}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={!dirty || pending} onClick={save}>
            {draft.status === 'draft' ? 'Guardar borrador' : 'Guardar cambios'}
          </Button>
          <Button
            variant="outline"
            disabled={!canPublish || pending}
            onClick={() => {
              setFailure(undefined);
              setDialog('publish');
            }}
          >
            Publicar
          </Button>
          <Button
            variant="outline"
            disabled={!canClose || pending}
            onClick={() => {
              setFailure(undefined);
              setDialog('close');
            }}
          >
            Cerrar curso
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <StepNav
          title="Apartados"
          width="100%"
          steps={steps}
          current={active}
          completed={completed}
          onSelect={setActive}
        />

        <section aria-labelledby="course-section-title" className="flex min-w-0 flex-col gap-6 rounded-card border border-line-subtle bg-surface-card p-5 md:p-6">
          <h2 id="course-section-title" className="text-h3 font-heading text-fg-heading">
            {COURSE_SECTIONS[active].label}
          </h2>
          {failure ? (
            <Alert tone="danger" title="No hemos podido completar la acción">
              {failure}
            </Alert>
          ) : null}
          {shown.length > 0 ? (
            <Alert tone="danger" title="Revisa los campos marcados">
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {shown.map((e) => (
                  <li key={`${e.key}-${e.message}`}>{e.message}</li>
                ))}
              </ul>
            </Alert>
          ) : null}
          <CourseSection index={active} course={draft} scope={scope} errors={shown} onPatch={update} />
        </section>
      </div>

      <section aria-labelledby="course-preview" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="course-preview" className="text-h3 font-heading text-fg-heading">
            Vista previa
          </h2>
          <p className="text-sm text-fg-muted">Así aparece en el catálogo de Talent, también sin guardar. Los enlaces están desactivados aquí.</p>
        </div>
        <ul inert className="max-w-sm">
          <CourseCard course={preview} />
        </ul>
      </section>

      <ActionDialog
        open={dialog === 'publish'}
        title="Publicar curso"
        description="Aparecerá en el catálogo de cursos de Talent, con la fecha de inicio que hayas puesto."
        confirmLabel="Publicar"
        done="No hemos publicado el curso. En la demo, el estado no cambia."
        onConfirm={() => onPublish(draft).catch(failsIn(setFailure, () => setDialog(undefined)))}
        onClose={() => setDialog(undefined)}
      />
      <ActionDialog
        open={dialog === 'close'}
        title="Cerrar curso"
        description="Dejará de aceptar inscripciones. Lo que ya está guardado se conserva."
        confirmLabel="Cerrar curso"
        done="No hemos cerrado el curso. En la demo, el estado no cambia."
        onConfirm={() => onClose(draft.id).catch(failsIn(setFailure, () => setDialog(undefined)))}
        onClose={() => setDialog(undefined)}
      />

      {notice ? <SimulationNotice message={notice} onDismiss={dismiss} /> : null}
    </div>
  );
}
