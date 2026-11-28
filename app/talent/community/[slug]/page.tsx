import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@ds';
import { CommunityRules } from '@/components/community/CommunityRules';
import { CommunityThread } from '@/components/community/CommunityThread';
import { formatDate } from '@/lib/format';
import { talentHome } from '@/lib/routes';
import { requireSession } from '@/lib/session';
import { getCommunityThread } from '@/lib/services/community';

type Props = { params: Promise<{ slug: string }> };

/* Página privada: el título es el de la conversación, sin datos de la persona. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  await requireSession();
  const thread = await getCommunityThread(slug);
  return { title: thread ? `${thread.title} · BeWay` : 'Conversación no encontrada · BeWay', robots: { index: false } };
}

/* Conversación (BE-052). Un slug que no existe da 404 dentro del espacio. Responder y denunciar son simulaciones. */
export default async function CommunityThreadPage({ params }: Props) {
  const { slug } = await params;
  const session = await requireSession();
  const thread = await getCommunityThread(slug);
  if (!thread) notFound();

  return (
    <div className="mx-auto flex w-full max-w-187.5 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-4">
        <Breadcrumbs
          aria-label="Ruta de navegación"
          items={[{ label: 'Inicio', href: talentHome }, { label: 'Comunidad', href: '/talent/community' }, { label: thread.title }]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{thread.title}</h1>
          <p className="text-sm text-fg-muted">{`${thread.topic} · ${thread.author} · ${formatDate(thread.createdAt)}`}</p>
        </div>
      </header>

      <CommunityThread
        key={thread.slug}
        slug={thread.slug}
        topicId={thread.id}
        body={thread.body}
        userId={session.userId}
        displayName={session.displayName}
        replies={thread.replies}
      />

      <CommunityRules />
    </div>
  );
}
