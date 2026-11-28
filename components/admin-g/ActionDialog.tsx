'use client';

import { type ReactNode, useCallback, useState, useTransition } from 'react';
import { Alert, Button, Dialog } from '@ds';
import { SimulationNotice } from '@/components/SimulationNotice';

/* Acción de Admin CLH con confirmación (Dialog). Toda escritura es una simulación (DEC-006): al confirmar, el aviso dice
   que nada cambia de verdad. `onConfirm` lanza un Error con un código si no puede seguir; el diálogo lo traduce y no se cierra.
   Un código vacío ('reason-required' en ClaimsList) ya lo muestra el propio campo, así que aquí no sale aviso.
   El aviso vive aquí y sobrevive al cierre, así que el listado no necesita estado propio. */

/* Next oculta el mensaje de las server actions en producción: lo que no esté aquí sale como texto genérico en español. */
const messages = new Map([
  ['forbidden', 'No tienes permiso para esta acción.'],
  ['self-action', 'No puedes hacer esto con tu propia cuenta.'],
  ['invalid-roles', 'Elige al menos el rol Talent.'],
  ['reason-required', ''],
]);

export function ActionDialog({
  open,
  title,
  description,
  confirmLabel,
  done,
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  /* Aviso de simulación que aparece al confirmar. */
  done: string;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
  children?: ReactNode;
}) {
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();
  const dismiss = useCallback(() => setNotice(undefined), []);

  const close = () => {
    setError(undefined);
    onClose();
  };

  const confirm = () => {
    startTransition(async () => {
      try {
        await onConfirm();
        setError(undefined);
        onClose();
        setNotice(done);
      } catch (e) {
        const code = e instanceof Error ? e.message : '';
        setError(messages.get(code) ?? 'No hemos podido completar la acción.');
      }
    });
  };

  return (
    <>
      <Dialog
        open={open}
        title={title}
        description={description}
        onClose={close}
        width={480}
        footer={
          <>
            <Button type="button" variant="outline" disabled={pending} onClick={close}>
              Cancelar
            </Button>
            <Button type="button" variant="primary" disabled={pending} onClick={confirm}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        {children}
        {error ? <Alert tone="danger">{error}</Alert> : null}
      </Dialog>
      {notice ? <SimulationNotice message={notice} onDismiss={dismiss} /> : null}
    </>
  );
}
