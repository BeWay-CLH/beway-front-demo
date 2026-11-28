'use client';

import { useCallback, useState, useTransition } from 'react';
import { Button, Dialog, Field, Textarea } from '@ds';
import { SimulationNotice } from '@/components/SimulationNotice';
import { approveAndPublish, requestChanges } from '@/lib/actions/editorial';

/* Decisión sobre un envío (F-04): aprobar y publicar, o pedir cambios con comentario obligatorio. Las dos pasan por `Dialog`
   y son simulaciones (DEC-006): el aviso lo dice y la ficha pública no cambia. */
export function ReviewDecisions({ reviewId, companyName }: { reviewId: string; companyName: string }) {
  const [open, setOpen] = useState<'approve' | 'changes' | null>(null);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();
  const dismiss = useCallback(() => setNotice(undefined), []);

  const close = () => {
    setOpen(null);
    setError(undefined);
  };

  const approve = () => {
    startTransition(async () => {
      await approveAndPublish(reviewId);
      setOpen(null);
      setNotice(`No hemos publicado la ficha de ${companyName}. En la demo, la ficha pública no cambia.`);
    });
  };

  const sendChanges = () => {
    if (!comment.trim()) {
      setError('Escribe qué debe cambiar antes de enviarlo.');
      return;
    }
    startTransition(async () => {
      await requestChanges(reviewId, comment);
      setOpen(null);
      setComment('');
      setError(undefined);
      setNotice(`No hemos enviado tu comentario a ${companyName}. En la demo, el envío sigue igual.`);
    });
  };

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" icon="check" disabled={pending} onClick={() => setOpen('approve')}>
          Aprobar y publicar
        </Button>
        <Button variant="secondary" icon="message-square" disabled={pending} onClick={() => setOpen('changes')}>
          Pedir cambios
        </Button>
      </div>

      <Dialog
        open={open === 'approve'}
        title="Aprobar y publicar"
        description={`Se aprueba el envío de ${companyName}. Cuando se publique, las personas visitantes verán estos cambios.`}
        onClose={close}
        width={480}
        footer={
          <>
            <Button type="button" variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button type="button" variant="primary" disabled={pending} onClick={approve}>
              Aprobar y publicar
            </Button>
          </>
        }
      />

      <Dialog
        open={open === 'changes'}
        title="Pedir cambios"
        description={`La empresa recibirá tu comentario y podrá corregir el envío de ${companyName}.`}
        onClose={close}
        width={480}
        footer={
          <>
            <Button type="button" variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button type="button" variant="primary" disabled={pending} onClick={sendChanges}>
              Pedir cambios
            </Button>
          </>
        }
      >
        <Field label="Qué debe cambiar" htmlFor="review-comment" required error={error}>
          <Textarea
            id="review-comment"
            rows={4}
            value={comment}
            invalid={Boolean(error)}
            onChange={(e) => setComment(e.target.value)}
          />
        </Field>
      </Dialog>

      {notice ? <SimulationNotice message={notice} onDismiss={dismiss} /> : null}
    </>
  );
}
