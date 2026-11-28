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
  const project = found?.kind === 'miniproject' ? found : null;
  return {
    title: project ? `${project.title} · BeWay` : 'Miniproyecto no encontrado · BeWay',
    description: project?.summary,
    robots: { index: false },
  };
}

/* Detalle de miniproyecto (ficha 20): una práctica individual. Mismo patrón que el challenge, con su lateral "Práctica individual"
   y su propio CTA "Comenzar proyecto". Si ya se empezó, el CTA pasa a continuar. Un slug que no existe, o que es un challenge, da 404. */
export default async function MiniprojectPage({ params }: Props) {
  const { slug } = await params;
  const session = await requireSession();
  const project = await getChallengeBySlug(slug, session.userId);
  if (!project || project.kind !== 'miniproject') notFound();

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Inicio', href: '/talent/dashboard' },
          { label: 'Miniproyectos', href: '/talent/miniprojects' },
          { label: project.title },
        ]}
      />
      <ChallengeHero challenge={project} eyebrow="Miniproyecto en BeWay" />
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_335px] md:items-start md:gap-10">
        <ChallengeBriefing challenge={project} />
        <aside className="md:sticky md:top-36">
          <ParticipationPanel userId={session.userId} challenge={project} />
        </aside>
      </div>
    </div>
  );
}
