'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { Alert, Breadcrumbs, Button } from '@ds';
import { ActionDialog } from '@/components/admin-g/ActionDialog';
import { SimulationNotice } from '@/components/SimulationNotice';
import { formatCount } from '@/lib/format';
import { type SurveyAdminDetailVM, surveyErrors } from '@/lib/models/survey-admin';
import { type SurveyScope, SurveyFields } from './SurveyFields';
import { SurveyPreview } from './SurveyPreview';
import { SurveySectionsEditor } from './SurveySectionsEditor';
import { SurveyStatusBadge } from './SurveyStatusBadge';

/* Editor de encuesta (F-05, BE-018). Lo usa Admin CLH (`scope.kind === 'admin'`, elige empresa) y, después, el Company Portal
   (`scope.kind === 'company'`, empresa fijada). Las acciones llegan por props: el editor no decide quién escribe.
   Con respuestas, las preguntas quedan bloqueadas y el resto se edita. Publicar y cerrar pasan por ActionDialog. Un error de
   la acción se muestra en el editor o en el diálogo: nunca sale de la pantalla y no se pierden los cambios. Todas las escrituras
   son simulaciones (DEC-006): el "guardado" dura lo que la pantalla. */

type Props = {
  survey: SurveyAdminDetailVM;
  scope: SurveyScope;
  onSave: (survey: SurveyAdminDetailVM) => Promise<unknown>;
  onPublish: (survey: SurveyAdminDetailVM) => Promise<unknown>;
  onClose: (surveyId: string) => Promise<unknown>;
};

/* Motivos que devuelven las acciones (lib/actions/survey-admin.ts). Cualquier otro error, o uno que Next oculta en producción,
   se dice en genérico. */
const reasons: Record<string, string> = {
  'not-found': 'No encontramos esta encuesta. Quizá ya no existe.',
  conflict: 'El estado de la encuesta ha cambiado. Recarga la pantalla para verlo.',
  locked: 'Esta encuesta ya tiene respuestas, así que sus preguntas no se pueden cambiar.',
  'invalid-survey': 'Revisa los campos marcados antes de guardar.',
  forbidden: 'Tu cuenta no puede editar encuestas.',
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

export function SurveyEditor({ survey, scope, onSave, onPublish, onClose }: Props) {
  const [saved, setSaved] = useState(survey);
  const [draft, setDraft] = useState(survey);
  const [showErrors, setShowErrors] = useState(false);
  const [dialog, setDialog] = useState<'publish' | 'close'>();
  const [failure, setFailure] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();
  const dismiss = useCallback(() => setNotice(undefined), []);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const errors = surveyErrors(draft);
  /* Sin cambios, los errores son los de la encuesta guardada. Un formulario nuevo no grita antes de escribir nada. */
  const shown = dirty || showErrors ? errors : [];
  const locked = draft.responses > 0;
  const canPublish = draft.status === 'draft' && !dirty && errors.length === 0;
  const canClose = draft.status === 'published' && !dirty;
  const hint = dirty
    ? errors.length > 0
      ? 'Corrige los campos marcados antes de guardar.'
      : 'Guarda los cambios antes de publicarla o cerrarla.'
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

  const update = (patch: Partial<SurveyAdminDetailVM>) => setDraft((d) => ({ ...d, ...patch }));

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
      ? [{ label: 'Panel', href: '/admin/dashboard' }, { label: 'Encuestas', href: '/admin/surveys' }, { label: draft.title.trim() || 'Nueva encuesta' }]
      : [{ label: scope.publisher.name }];
  const responses = draft.responses === 1 ? '1 respuesta' : `${formatCount(draft.responses)} respuestas`;

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs aria-label="Ruta de navegación" items={crumbs} />

      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{draft.title.trim() || 'Nueva encuesta'}</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-fg-muted">
          <SurveyStatusBadge status={draft.status} />
          <span>{responses}</span>
        </p>
      </header>

      {locked ? (
        <Alert tone="warning" title="Esta encuesta ya tiene respuestas">
          Sus secciones y preguntas no se pueden cambiar. Los datos, la audiencia y las fechas sí.
        </Alert>
      ) : null}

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
            Cerrar encuesta
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start lg:gap-10">
        <div className="flex min-w-0 flex-col gap-10">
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

          <SurveyFields survey={draft} scope={scope} errors={shown} onPatch={update} />

          <section aria-labelledby="sv-secciones" className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 id="sv-secciones" className="text-h3 font-heading text-fg-heading">
                Secciones y preguntas
              </h2>
              <p className="text-sm text-fg-muted">Así las recibe la persona que responde, en el mismo orden.</p>
            </div>
            <fieldset disabled={locked} className="min-w-0 border-0 p-0">
              <SurveySectionsEditor sections={draft.sections} errors={shown} onChange={(sections) => update({ sections })} />
            </fieldset>
          </section>
        </div>

        <aside aria-labelledby="sv-preview" className="flex min-w-0 flex-col gap-4">
          <h2 id="sv-preview" className="text-h3 font-heading text-fg-heading">
            Vista previa
          </h2>
          <p className="text-sm text-fg-muted">Lo que ve la persona, también sin guardar.</p>
          <SurveyPreview survey={draft} />
        </aside>
      </div>

      <ActionDialog
        open={dialog === 'publish'}
        title="Publicar encuesta"
        description="Quien esté en la audiencia podrá responderla. Desde la primera respuesta, sus preguntas dejarán de poder cambiarse."
        confirmLabel="Publicar"
        done="No hemos publicado la encuesta. En la demo, el estado no cambia."
        onConfirm={() => onPublish(draft).catch(failsIn(setFailure, () => setDialog(undefined)))}
        onClose={() => setDialog(undefined)}
      />
      <ActionDialog
        open={dialog === 'close'}
        title="Cerrar encuesta"
        description="Dejará de aceptar respuestas. Lo que ya se haya enviado se conserva."
        confirmLabel="Cerrar encuesta"
        done="No hemos cerrado la encuesta. En la demo, el estado no cambia."
        onConfirm={() => onClose(draft.id).catch(failsIn(setFailure, () => setDialog(undefined)))}
        onClose={() => setDialog(undefined)}
      />

      {notice ? <SimulationNotice message={notice} onDismiss={dismiss} /> : null}
    </div>
  );
}
