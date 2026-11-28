import type { Metadata } from 'next';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { getPortalTalent } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Talento · BeWay', robots: { index: false } };

/* Talento (BE-072): solo perfiles públicos que siguen a la empresa. Un perfil privado no aparece, ni siquiera por nombre. */
export default async function CompanyTalentPage() {
  const people = await getPortalTalent(await requireCompanyId());
  return (
    <PortalPage title="Talento" intro="Personas con perfil público que siguen a tu empresa. Los perfiles privados no se muestran.">
      <PortalList
        label="persona"
        titleHeader="Persona"
        columns={[
          { key: 'location', header: 'Lugar', width: '10rem' },
          { key: 'skills', header: 'Habilidades declaradas', width: '20rem' },
        ]}
        rows={people.map((p) => ({
          id: p.userId,
          title: p.displayName,
          href: `/u/${p.username}`,
          subtitle: p.headline,
          cells: { location: p.location, skills: p.skills.length > 0 ? p.skills.join(', ') : '—' },
        }))}
        empty={{ title: 'Todavía no te sigue nadie con perfil público', description: 'Cuando alguien te siga, lo verás aquí.' }}
      />
    </PortalPage>
  );
}
