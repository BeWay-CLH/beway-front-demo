import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@ds';
import { ProposalForm } from '@/components/challenge/ProposalForm';
import { requireSession } from '@/lib/session';
import { getChallengeBySlug, getProposal } from '@/lib/services/challenges';

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: 'Propuesta · BeWay', robots: { index: false } };

/* Propuesta del challenge (ficha 18). Página privada: el formulario arranca con la propuesta que ya existe y el envío es una
   simulación. Un slug que no existe, o que es un miniproyecto, da 404 dentro del espacio. */
export default async function ChallengeSubmitPage({ params }: Props) {
  const { slug } = await params;
  const session = await requireSession();
  const challenge = await getChallengeBySlug(slug, session.userId);
  if (!challenge || challenge.kind !== 'challenge') notFound();
  const proposal = await getProposal(session.userId, slug);

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Inicio', href: '/talent/dashboard' },
          { label: 'Challenges', href: '/talent/challenges' },
          { label: challenge.title, href: `/talent/challenges/${challenge.slug}` },
          { label: 'Propuesta' },
        ]}
      />
      <ProposalForm challenge={challenge} userId={session.userId} initialDraft={proposal ?? undefined} />
    </div>
  );
}
