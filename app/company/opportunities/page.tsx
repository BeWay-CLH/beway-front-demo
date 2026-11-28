import type { Metadata } from 'next';
import { Alert } from '@ds';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatDate } from '@/lib/format';
import { STAGE_LABEL, type ApplicationStage } from '@/lib/models/company-portal';
import type { OpportunityModality, OpportunityType } from '@/lib/models/opportunity';
import { getPortalOpportunities } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Oportunidades · BeWay', robots: { index: false } };

const modality: Record<OpportunityModality, string> = { presencial: 'Presencial', remoto: 'En remoto', hibrido: 'Híbrido' };
const type: Record<OpportunityType, string> = { empleo: 'Empleo', practicas: 'Prácticas' };
const stageTone: Record<ApplicationStage, 'accent' | 'neutral' | 'success'> = { new: 'accent', viewed: 'neutral', interview: 'success' };

/* Oportunidades de la empresa y candidaturas (BE-070). Una candidatura solo se enseña si la persona consintió compartir su perfil. */
export default async function CompanyOpportunitiesPage() {
  const { items, applications } = await getPortalOpportunities(await requireCompanyId());
  const hidden = applications.hiddenWithoutConsent;
  return (
    <PortalPage
      title="Oportunidades"
      intro="Las vacantes y prácticas que publicas y las candidaturas que recibes."
      example="Las candidaturas son de ejemplo. Cambiar de fase o publicar una oportunidad se conectará con la API."
    >
      <section aria-labelledby="mine" className="flex flex-col gap-4">
        <h2 id="mine" className="text-h3 font-heading text-fg-heading">
          Tus oportunidades
        </h2>
        <PortalList
          label="oportunidad"
          titleHeader="Oportunidad"
          columns={[
            { key: 'type', header: 'Tipo', width: '9rem' },
            { key: 'modality', header: 'Modalidad', width: '10rem' },
            { key: 'location', header: 'Lugar', width: '12rem' },
            { key: 'closes', header: 'Cierra', width: '9rem' },
          ]}
          rows={items.map((o) => ({
            id: o.id,
            title: o.title,
            href: `/talent/opportunities/${o.slug}`,
            cells: { type: type[o.type], modality: modality[o.modality], location: o.location, closes: formatDate(o.closesAt) },
          }))}
          empty={{ title: 'Aún no has publicado oportunidades', description: 'Cuando publiques una, aparecerá aquí.' }}
        />
      </section>
      <section aria-labelledby="apps" className="flex flex-col gap-4">
        <h2 id="apps" className="text-h3 font-heading text-fg-heading">
          Candidaturas (ejemplo)
        </h2>
        {hidden > 0 ? (
          <Alert tone="info" title="Perfiles que no se comparten">
            {hidden === 1 ? 'Hay 1 candidatura' : `Hay ${hidden} candidaturas`} de personas que no han aceptado compartir su perfil contigo. No las mostramos.
          </Alert>
        ) : null}
        <PortalList
          label="candidatura"
          titleHeader="Persona"
          columns={[
            { key: 'opportunity', header: 'Oportunidad', width: '20rem' },
            { key: 'date', header: 'Enviada', width: '9rem' },
          ]}
          rows={applications.items.map((a) => ({
            id: a.id,
            title: a.applicantName,
            href: a.username ? `/u/${a.username}` : undefined,
            subtitle: a.headline,
            status: { label: STAGE_LABEL[a.stage], tone: stageTone[a.stage] },
            cells: { opportunity: a.opportunityTitle, date: formatDate(a.appliedAt) },
          }))}
          empty={{ title: 'Todavía no has recibido candidaturas', description: 'Las verás aquí cuando alguien se presente y comparta su perfil.' }}
        />
      </section>
    </PortalPage>
  );
}
