import type { Metadata } from 'next';
import { NavButton } from '@/components/NavButton';
import { ThreadList } from '@/components/messages/ThreadList';
import { requireSession } from '@/lib/session';
import { getMessageThreads } from '@/lib/services/messages';

export const metadata: Metadata = { title: 'Mensajes · BeWay', robots: { index: false } };

/* Bandeja (BE-054). Solo ve sus conversaciones: el servicio filtra por el userId de la sesión (DEC-067). */
export default async function MessagesPage() {
  const session = await requireSession();
  const threads = await getMessageThreads(session.userId);
  const unread = threads.filter((t) => t.unread).length;
  const unreadText =
    unread === 0 ? 'No tienes conversaciones sin leer.' : unread === 1 ? 'Tienes 1 conversación sin leer.' : `Tienes ${unread} conversaciones sin leer.`;

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Mensajes</h1>
        <p className="text-fg-muted">
          {threads.length > 0 ? unreadText : 'Aquí llegan las conversaciones con empresas y con CLH. Son de ejemplo.'}
        </p>
      </header>

      {threads.length > 0 ? (
        <ThreadList threads={threads} />
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-fg-body">Todavía no tienes mensajes. Cuando una empresa o CLH te escriba, la conversación aparecerá aquí.</p>
          <NavButton href="/talent/community" variant="ghost" iconAfter="arrow-right" className="-ml-4">
            Ir a la comunidad
          </NavButton>
        </div>
      )}
    </div>
  );
}
