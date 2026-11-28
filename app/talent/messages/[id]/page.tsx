import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@ds';
import { MessageThread } from '@/components/messages/MessageThread';
import { talentHome } from '@/lib/routes';
import { requireSession } from '@/lib/session';
import { getMessageThread } from '@/lib/services/messages';

type Props = { params: Promise<{ id: string }> };

/* Página privada: el título genérico no repite el asunto ni el nombre del interlocutor. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const session = await requireSession();
  const thread = await getMessageThread(id, session.userId);
  return { title: thread ? 'Mensaje · BeWay' : 'Mensaje no encontrado · BeWay', robots: { index: false } };
}

/* Conversación (BE-055). Si no existe o no es de la persona, 404 dentro del espacio. Enviar es una simulación, sin adjuntos. */
export default async function MessageThreadPage({ params }: Props) {
  const { id } = await params;
  const session = await requireSession();
  const thread = await getMessageThread(id, session.userId);
  if (!thread) notFound();

  return (
    <div className="mx-auto flex w-full max-w-187.5 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-4">
        <Breadcrumbs
          aria-label="Ruta de navegación"
          items={[{ label: 'Inicio', href: talentHome }, { label: 'Mensajes', href: '/talent/messages' }, { label: thread.counterpart.name }]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{thread.subject}</h1>
          <p className="text-fg-muted">{`${thread.counterpart.name} · ${thread.counterpart.org}`}</p>
        </div>
      </header>

      <MessageThread key={thread.id} threadId={thread.id} userId={session.userId} counterpart={thread.counterpart.name} messages={thread.messages} />
    </div>
  );
}
