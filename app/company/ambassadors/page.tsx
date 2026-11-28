import type { Metadata } from 'next';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatCount } from '@/lib/format';
import { getPortalAmbassadors } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Embajadores · BeWay', robots: { index: false } };

export default async function CompanyAmbassadorsPage() {
  const items = await getPortalAmbassadors(await requireCompanyId());
  return (
    <PortalPage
      title="Embajadores"
      intro="Personas de tu equipo que acompañan al talento en tus programas."
      example="Los embajadores de esta pantalla son de ejemplo. Invitar o quitar a alguien se conectará con la API."
    >
      <PortalList
        label="embajador"
        titleHeader="Persona"
        columns={[
          { key: 'program', header: 'Programa', width: '18rem' },
          { key: 'sessions', header: 'Sesiones (ejemplo)', width: '10rem', align: 'right' },
        ]}
        rows={items.map((a) => ({
          id: a.id,
          title: a.name,
          subtitle: a.role,
          status: a.status === 'active' ? { label: 'Activo', tone: 'success' } : { label: 'Invitado', tone: 'neutral' },
          cells: { program: a.program, sessions: formatCount(a.sessions) },
        }))}
        empty={{ title: 'Aún no tienes embajadores', description: 'Invita a alguien de tu equipo cuando exista la API.' }}
      />
    </PortalPage>
  );
}
