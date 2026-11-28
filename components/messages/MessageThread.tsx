'use client';

import { useState, type FormEvent } from 'react';
import { Alert, Button, Field, Textarea, Toast } from '@ds';
import { appendStored, useStoredList } from '@/components/demo-store';
import { sendMessage } from '@/lib/actions/messages';
import { formatCount, formatDate } from '@/lib/format';
import type { MessageVM } from '@/lib/models/messages';

const MAX_LENGTH = 2000;
const today = () => new Date().toISOString().slice(0, 10);

/* Hilo de una conversación (BE-055): los mensajes del ejemplo y los que la persona envía en esta sesión. Enviar es una simulación:
   el mensaje solo aparece aquí, no llega a nadie y no admite adjuntos (DEC-006). */
export function MessageThread({
  threadId,
  userId,
  counterpart,
  messages,
}: {
  threadId: string;
  userId: string;
  counterpart: string;
  messages: MessageVM[];
}) {
  const storeKey = `beway-demo-messages-sent:${userId}:${threadId}`;
  const stored = useStoredList<MessageVM>(storeKey);
  /* Si el almacenamiento está bloqueado, lo enviado sigue viéndose hasta recargar; con él, se deduplica por id. */
  const [sent, setSent] = useState<MessageVM[]>([]);
  const all = [...messages, ...stored, ...sent.filter((s) => !stored.some((x) => x.id === s.id))];
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string>();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return setError('Escribe un mensaje antes de enviarlo.');
    if (text.length > MAX_LENGTH) return setError('El mensaje supera los 2.000 caracteres. Acórtalo un poco.');
    setPending(true);
    try {
      await sendMessage(threadId, text);
      const message = { id: `msg-session-${Date.now()}`, mine: true, body: text, sentAt: today() };
      appendStored(storeKey, message);
      setSent((list) => [...list, message]);
      setDraft('');
      setNotice('Mensaje enviado en simulación. Solo aparece en esta sesión y no llega a nadie.');
    } catch {
      setError('No hemos podido enviar la simulación. Inténtalo de nuevo.');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <ol aria-label="Mensajes" className="flex flex-col gap-4">
        {all.map((m) => (
          <li key={m.id} className={`flex flex-col gap-1 ${m.mine ? 'items-end' : 'items-start'}`}>
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-card border border-line-subtle px-4 py-3 text-fg-body md:max-w-xl ${
                m.mine ? 'bg-surface-sunken' : 'bg-surface-card'
              }`}
            >
              {m.body}
            </p>
            <time dateTime={m.sentAt} className="text-xs tabular-nums text-fg-muted">
              {m.mine ? `Tú · ${formatDate(m.sentAt)}` : `${counterpart} · ${formatDate(m.sentAt)}`}
            </time>
          </li>
        ))}
      </ol>

      <form onSubmit={submit} noValidate className="flex flex-col gap-4 border-t border-line-subtle pt-6">
        <Alert tone="info" title="Simulación">
          Tu mensaje no se envía a nadie: solo aparece en esta sesión. La demo no admite adjuntos.
        </Alert>
        <Field label="Escribe tu mensaje" htmlFor="message-body" error={error} hint={`Solo texto, hasta ${formatCount(MAX_LENGTH)} caracteres.`}>
          <Textarea
            id="message-body"
            rows={4}
            value={draft}
            invalid={Boolean(error)}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(undefined);
            }}
          />
        </Field>
        <div>
          <Button type="submit" variant="primary" disabled={pending}>
            Enviar mensaje
          </Button>
        </div>
      </form>

      {notice ? (
        <div className="fixed inset-x-4 bottom-4 z-50 flex justify-center md:inset-x-auto md:right-6 md:justify-end">
          <Toast tone="info" title="Simulación" message={notice} onDismiss={() => setNotice(undefined)} />
        </div>
      ) : null}
    </div>
  );
}
