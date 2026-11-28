import Link from 'next/link';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/format';
import type { MessageThreadVM } from '@/lib/models/messages';

/* Bandeja de mensajes (BE-054): una fila por conversación, con su interlocutor, el asunto, el último mensaje y si hay novedades. */
export function ThreadList({ threads }: { threads: MessageThreadVM[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {threads.map((t) => (
        <li key={t.id}>
          <Link
            href={`/talent/messages/${t.id}`}
            className="flex flex-col gap-2 rounded-card border border-line-subtle bg-surface-card p-5 transition-control hover:border-line-control"
          >
            <span className="font-heading text-h3 text-fg-heading">{t.subject}</span>
            <span className="line-clamp-2 text-sm text-fg-body">{t.preview}</span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm tabular-nums text-fg-muted">
              <span>{`${t.counterpart.name} · ${t.counterpart.org}`}</span>
              <time dateTime={t.updatedAt}>{formatDate(t.updatedAt)}</time>
              {t.unread ? (
                <StatusBadge tone="accent" dot>
                  No leído
                </StatusBadge>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
