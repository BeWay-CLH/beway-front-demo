import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ApplicationFlow } from '@/components/apply/ApplicationFlow';
import { requireSession } from '@/lib/session';
import { getOpportunityBySlug } from '@/lib/services/opportunities';
import { getAccountSettings, getProfileForm } from '@/lib/services/profiles';

export const metadata: Metadata = { title: 'Candidatura · BeWay', robots: { index: false } };

/* Candidatura (fichas 29 y 30). Lee el perfil y su visibilidad (solo lectura) y pasa al cliente solo lo que muestra el paso 1.
   Un slug que no existe da 404. El ancho lo fija el flujo. */
export default async function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await requireSession();
  const [opportunity, profile, settings] = await Promise.all([
    getOpportunityBySlug(slug),
    getProfileForm(session.userId),
    getAccountSettings(session.userId),
  ]);
  if (!opportunity) notFound();

  return (
    <div className="mx-auto flex w-full flex-col px-4 py-8 md:px-6 md:py-10">
      <ApplicationFlow
        userId={session.userId}
        opportunity={opportunity}
        profile={
          profile
            ? {
                displayName: profile.displayName,
                headline: profile.headline ?? '',
                experienceCount: profile.experience.length,
                skillsCount: profile.skills.length,
              }
            : null
        }
        isPrivate={settings?.visibility === 'private'}
      />
    </div>
  );
}
