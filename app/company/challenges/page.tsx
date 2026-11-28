import type { Metadata } from 'next';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatDate } from '@/lib/format';
import type { ChallengeStatus } from '@/lib/models/challenge';
import { PROPOSAL_LABEL, type ProposalStatus } from '@/lib/models/company-portal';
import { getPortalChallenges } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Challenges · BeWay', robots: { index: false } };

const challengeStatus: Record<ChallengeStatus, { label: string; tone: 'success' | 'neutral' | 'accent' }> = {
  open: { label: 'Abierto', tone: 'success' },
  soon: { label: 'Próximamente', tone: 'accent' },
  closed: { label: 'Cerrado', tone: 'neutral' },
};
const proposalTone: Record<ProposalStatus, 'accent' | 'neutral' | 'success'> = { new: 'accent', reviewed: 'neutral', shortlisted: 'success' };

/* Challenges de la empresa y propuestas recibidas (BE-071). Los challenges son los del catálogo de Talent; las propuestas son de ejemplo. */
export default async function CompanyChallengesPage() {
  const { items, proposals } = await getPortalChallenges(await requireCompanyId());
  return (
    <PortalPage
      title="Challenges"
      intro="Los retos que planteas al talento y las propuestas que te llegan."
      example="Las propuestas son de ejemplo. Revisarlas, preseleccionarlas o crear un challenge nuevo se conectará con la API."
    >
      <section aria-labelledby="mine" className="flex flex-col gap-4">
        <h2 id="mine" className="text-h3 font-heading text-fg-heading">
          Tus challenges
        </h2>
        <PortalList
          label="challenge"
          titleHeader="Challenge"
          columns={[
            { key: 'format', header: 'Formato', width: '16rem' },
            { key: 'deadline', header: 'Cierre', width: '10rem' },
          ]}
          rows={items.map((c) => ({
            id: c.id,
            title: c.title,
            href: `/talent/challenges/${c.slug}`,
            subtitle: c.kind === 'miniproject' ? 'Miniproyecto' : undefined,
            status: challengeStatus[c.status],
            cells: { format: c.format, deadline: c.deadline ? formatDate(c.deadline) : 'Según convocatoria' },
          }))}
          empty={{ title: 'Aún no has publicado challenges', description: 'Cuando publiques uno, aparecerá aquí.' }}
        />
      </section>
      <section aria-labelledby="proposals" className="flex flex-col gap-4">
        <h2 id="proposals" className="text-h3 font-heading text-fg-heading">
          Propuestas recibidas (ejemplo)
        </h2>
        <PortalList
          label="propuesta"
          titleHeader="Propuesta"
          columns={[
            { key: 'author', header: 'Persona', width: '12rem' },
            { key: 'challenge', header: 'Challenge', width: '20rem' },
            { key: 'date', header: 'Enviada', width: '9rem' },
          ]}
          rows={proposals.map((p) => ({
            id: p.id,
            title: p.title,
            status: { label: PROPOSAL_LABEL[p.status], tone: proposalTone[p.status] },
            cells: { author: p.authorName, challenge: p.challengeTitle, date: formatDate(p.submittedAt) },
          }))}
          empty={{ title: 'Todavía no has recibido propuestas', description: 'Las verás aquí cuando alguien envíe la suya.' }}
        />
      </section>
    </PortalPage>
  );
}
