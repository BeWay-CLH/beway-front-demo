import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge } from '@ds';
import { ChallengeCard } from '@/components/challenge/ChallengeCard';
import { NextStepBlock } from '@/components/dashboard/NextStepBlock';
import { CredentialRows, EventList, OpportunityRows, WeekList } from '@/components/dashboard/DashboardRows';
import { PendingSurveys } from '@/components/dashboard/PendingSurveys';
import { ScorePanel } from '@/components/dashboard/ScorePanel';
import { SuggestedCompanies } from '@/components/dashboard/SuggestedCompanies';
import { StatusBadge } from '@/components/StatusBadge';
import { NavButton } from '@/components/NavButton';
import { formatList } from '@/lib/format';
import { requireSession } from '@/lib/session';
import { getEvents, getTalentDashboard } from '@/lib/services/dashboard';

export const metadata: Metadata = { title: 'Mi panel · BeWay', robots: { index: false } };

/* Panel del talento (fichas 21 y 22). Dos columnas desde el escritorio: a la izquierda lo que hacer, a la derecha lo que
   viene. Todo enlace lleva a un destino real; las cifras de BEWAY Score y ranking son ejemplos rotulados. */
export default async function TalentDashboard() {
  const session = await requireSession();
  const [dashboard, events] = await Promise.all([getTalentDashboard(session.userId), getEvents(3)]);
  if (!dashboard) notFound();

  return (
    <div className="mx-auto flex w-full max-w-275 flex-col gap-6 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <span className="text-xs font-semibold tracking-wide text-fg-muted uppercase">Mi panel</span>
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{`Hola, ${dashboard.greetingName}.`}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-fg-muted">Esto es lo que tienes por delante.</p>
          <Badge tone="neutral">{`Perfil al ${dashboard.completionPercent} %`}</Badge>
        </div>
      </header>

      <NextStepBlock step={dashboard.nextStep} />

      <div className="grid gap-6 lg:grid-cols-[1.75fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="week-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <h2 id="week-title" className="text-h3 font-heading text-fg-heading">Tu semana</h2>
            <WeekList userId={session.userId} items={dashboard.week} />
          </section>

          <section aria-labelledby="companies-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <div className="flex flex-col gap-1">
              <h2 id="companies-title" className="text-h3 font-heading text-fg-heading">Empresas para ti</h2>
              {dashboard.interests.length > 0 ? (
                <p className="text-sm text-fg-muted">{`Por los temas de tu perfil: ${formatList(dashboard.interests)}.`}</p>
              ) : null}
            </div>
            {dashboard.interests.length > 0 ? (
              <SuggestedCompanies
                userId={session.userId}
                interests={dashboard.interests}
                candidates={dashboard.interestCompanies}
                followedIds={dashboard.followedIds}
              />
            ) : (
              <div className="flex flex-col items-start gap-3">
                <p className="text-fg-body">Elige los temas que te interesan y te enseñamos empresas de esos temas.</p>
                <NavButton href="/talent/profile/edit#intereses" variant="ghost" iconAfter="arrow-right" className="-ml-4">
                  Elegir intereses
                </NavButton>
              </div>
            )}
          </section>

          <section aria-labelledby="opportunities-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <h2 id="opportunities-title" className="text-h3 font-heading text-fg-heading">Oportunidades para ti</h2>
            <OpportunityRows opportunities={dashboard.opportunities} />
          </section>

          <section aria-labelledby="challenges-title" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="challenges-title" className="text-h3 font-heading text-fg-heading">Retos recomendados</h2>
              <NavButton href="/talent/challenges" variant="ghost" iconAfter="arrow-right" className="-mr-4">
                Ver todos los retos
              </NavButton>
            </div>
            {dashboard.challenges.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {dashboard.challenges.map((c, i) => (
                  <ChallengeCard key={c.id} challenge={c} index={i} started={c.participation !== 'none'} />
                ))}
              </div>
            ) : (
              <p className="text-fg-body">Ahora no hay retos recomendados para ti. Mira el catálogo completo.</p>
            )}
          </section>

          <section aria-labelledby="certs-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="certs-title" className="text-h3 font-heading text-fg-heading">Mis certificaciones</h2>
              {dashboard.credentials.length > 0 ? (
                <NavButton href="/talent/credentials" variant="ghost" iconAfter="arrow-right" className="-mr-4">
                  Ver todas
                </NavButton>
              ) : null}
            </div>
            <CredentialRows credentials={dashboard.credentials} />
          </section>
        </div>

        <aside aria-label="Resumen" className="flex min-w-0 flex-col gap-6">
          <ScorePanel />

          <section aria-labelledby="events-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 id="events-title" className="text-h3 font-heading text-fg-heading">Próximos eventos</h2>
              <StatusBadge tone="neutral">Ejemplo</StatusBadge>
            </div>
            <EventList events={events} />
          </section>

          <section aria-labelledby="survey-title" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <div className="flex flex-col gap-1">
              <h2 id="survey-title" className="text-h3 font-heading text-fg-heading">Tu voz también cuenta</h2>
              <p className="text-sm text-fg-muted">De las empresas que sigues o que te interesan.</p>
            </div>
            <PendingSurveys userId={session.userId} surveys={dashboard.surveys} />
          </section>
        </aside>
      </div>
    </div>
  );
}
