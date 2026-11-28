import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@ds';
import { ChallengeBriefing, ChallengeHero } from '@/components/challenge/Briefing';
import { ParticipationPanel } from '@/components/challenge/ParticipationPanel';
import { requireSession } from '@/lib/session';
import { getChallengeBySlug } from '@/lib/services/challenges';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const session = await requireSession();
  const found = await getChallengeBySlug(slug, session.userId);
  const challenge = found?.kind === 'challenge' ? found : null;
  return {
    title: challenge ? `${challenge.title} · BeWay` : 'Challenge no encontrado · BeWay',
    description: challenge?.summary,
    robots: { index: false },
  };
}

/* Detalle del challenge (ficha 17). Dos columnas: el briefing a la izquierda y el lateral "Tu participación." a la derecha. En
   móvil va primero el contenido y después el lateral. Entrar aquí no crea ninguna participación. Un slug que no existe, o que es
   un miniproyecto, da 404 dentro del espacio. */
export default async function ChallengePage({ params }: Props) {
  const { slug } = await params;
  const session = await requireSession();
  const challenge = await getChallengeBySlug(slug, session.userId);
  if (!challenge || challenge.kind !== 'challenge') notFound();

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Inicio', href: '/talent/dashboard' },
          { label: 'Challenges', href: '/talent/challenges' },
          { label: challenge.title },
        ]}
      />
      <ChallengeHero challenge={challenge} eyebrow={`Challenge de ${challenge.company.name}`} />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_335px] md:items-start md:gap-10">
        <ChallengeBriefing challenge={challenge} />
        <aside className="md:sticky md:top-36">
          <ParticipationPanel userId={session.userId} challenge={challenge} />
        </aside>
      </div>
    </div>
  );
}
