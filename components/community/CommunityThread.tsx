'use client';

import { useState, type FormEvent } from 'react';
import { Alert, Button, Field, Textarea, Toast } from '@ds';
import { appendStored, useStoredList } from '@/components/demo-store';
import { reportContent, replyToTopic } from '@/lib/actions/community';
import { formatCount, formatDate } from '@/lib/format';
import type { CommunityReplyVM } from '@/lib/models/community';

const MAX_LENGTH = 2000;
const today = () => new Date().toISOString().slice(0, 10);

type Notice = { tone: 'info' | 'danger'; message: string };

/* Hilo de una conversación (BE-052, BE-053): el cuerpo, las respuestas del ejemplo y las que la persona escribe en esta sesión.
   Responder y denunciar son simulaciones (DEC-006): la respuesta solo aparece aquí, y la denuncia no llega a nadie.
   Las respuestas propias no se denuncian (DEC-068). */
export function CommunityThread({
  slug,
  topicId,
  body,
  userId,
  displayName,
  replies,
}: {
  slug: string;
  topicId: string;
  body: string;
  userId: string;
  displayName: string;
  replies: CommunityReplyVM[];
}) {
  const storeKey = `beway-demo-community-replies:${userId}:${topicId}`;
  const stored = useStoredList<CommunityReplyVM>(storeKey);
  /* Si el almacenamiento está bloqueado, lo enviado sigue viéndose hasta recargar; con él, se deduplica por id. */
  const [sent, setSent] = useState<CommunityReplyVM[]>([]);
  const mine = [...stored, ...sent.filter((s) => !stored.some((x) => x.id === s.id))];
  const all = [...replies.map((r) => ({ ...r, own: false })), ...mine.map((r) => ({ ...r, own: true }))];

  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const [reported, setReported] = useState<Set<string>>(() => new Set());

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return setError('Escribe tu respuesta antes de publicarla.');
    if (text.length > MAX_LENGTH) return setError('La respuesta supera los 2.000 caracteres. Acórtala un poco.');
    setPending(true);
    try {
      await replyToTopic(slug, text);
      const reply = { id: `rep-session-${Date.now()}`, author: displayName, body: text, createdAt: today() };
      appendStored(storeKey, reply);
      setSent((list) => [...list, reply]);
      setDraft('');
      setNotice({ tone: 'info', message: 'Respuesta enviada en simulación. Solo aparece en esta sesión.' });
    } catch {
      setError('No hemos podido enviar la simulación. Inténtalo de nuevo.');
    } finally {
      setPending(false);
    }
  };

  /* Se marca antes de enviar para que un doble clic no repita la denuncia; si falla, se desmarca. */
  const report = async (targetId: string) => {
    if (reported.has(targetId)) return;
    setReported((set) => new Set(set).add(targetId));
    try {
      await reportContent(slug, targetId);
      setNotice({ tone: 'info', message: 'Denuncia simulada. En la demo no llega a ningún equipo.' });
    } catch {
      setReported((set) => {
        const next = new Set(set);
        next.delete(targetId);
        return next;
      });
      setNotice({ tone: 'danger', message: 'No hemos podido registrar la denuncia simulada. Inténtalo de nuevo.' });
    }
  };

  const threadReported = reported.has(topicId);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-5 md:p-6">
        <p className="whitespace-pre-line text-fg-body">{body}</p>
        <div>
          <Button variant="ghost" size="sm" icon="flag" disabled={threadReported} onClick={() => report(topicId)}>
            {threadReported ? 'Denunciada (simulación)' : 'Denunciar conversación'}
          </Button>
        </div>
      </section>

      <section aria-labelledby="replies-title" className="flex flex-col gap-2">
        <h2 id="replies-title" className="text-h3 font-heading text-fg-heading">
          {all.length === 0 ? 'Todavía no hay respuestas' : `${formatCount(all.length)} ${all.length === 1 ? 'respuesta' : 'respuestas'}`}
        </h2>
        {all.length > 0 ? (
          <ol className="flex flex-col divide-y divide-line-subtle">
            {all.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 py-4">
                <p className="text-sm">
                  <span className="font-semibold text-fg-heading">{r.author}</span>
                  <span className="text-fg-muted">{` · ${formatDate(r.createdAt)}`}</span>
                </p>
                <p className="whitespace-pre-line text-fg-body">{r.body}</p>
                {r.own ? null : (
                  <div>
                    <Button variant="ghost" size="sm" icon="flag" disabled={reported.has(r.id)} onClick={() => report(r.id)}>
                      {reported.has(r.id) ? 'Denunciada (simulación)' : 'Denunciar respuesta'}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        ) : null}
      </section>

      <form onSubmit={submit} noValidate aria-labelledby="reply-title" className="flex flex-col gap-4 border-t border-line-subtle pt-6">
        <h2 id="reply-title" className="text-h3 font-heading text-fg-heading">
          Responder
        </h2>
        <Alert tone="info" title="Simulación">
          Tu respuesta solo aparece en esta sesión. No se publica en la comunidad.
        </Alert>
        <Field label="Tu respuesta" htmlFor="community-reply" error={error} hint={`Hasta ${formatCount(MAX_LENGTH)} caracteres.`}>
          <Textarea
            id="community-reply"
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
            Publicar respuesta
          </Button>
        </div>
      </form>

      {notice ? (
        <div className="fixed inset-x-4 bottom-4 z-50 flex justify-center md:inset-x-auto md:right-6 md:justify-end">
          <Toast
            tone={notice.tone}
            title={notice.tone === 'danger' ? 'No se ha completado' : 'Simulación'}
            message={notice.message}
            onDismiss={() => setNotice(undefined)}
          />
        </div>
      ) : null}
    </div>
  );
}
