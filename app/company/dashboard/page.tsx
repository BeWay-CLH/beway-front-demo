import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card, StatStrip } from '@ds';
import { NavButton } from '@/components/NavButton';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatCount } from '@/lib/format';
import { getPortalSummary } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Inicio de empresa · BeWay', robots: { index: false } };

/* Inicio del Company Portal. Cifras de lo que la empresa ya tiene en la demo, más lo que espera respuesta. */
export default async function CompanyDashboard() {
  const summary = await getPortalSummary(await requireCompanyId());
  if (!summary) notFound();
  const { company, counts } = summary;
  const stats = [
    { value: formatCount(counts.followers), label: 'Seguidores', icon: 'users' },
    { value: formatCount(counts.surveysPublished), label: 'Encuestas publicadas', icon: 'clipboard-list' },
    { value: formatCount(counts.coursesPublished), label: 'Cursos publicados', icon: 'graduation-cap' },
    { value: formatCount(counts.challenges), label: 'Challenges', icon: 'trophy' },
    { value: formatCount(counts.opportunities), label: 'Oportunidades', icon: 'briefcase' },
  ];
  const tasks = [
    { title: 'Propuestas nuevas', text: counts.proposalsNew === 0 ? 'No hay propuestas sin revisar.' : `${counts.proposalsNew} esperan tu revisión.`, href: '/company/challenges', cta: 'Ver challenges' },
    { title: 'Candidaturas nuevas', text: counts.applicationsNew === 0 ? 'No hay candidaturas sin ver.' : `${counts.applicationsNew} sin ver, de personas que han compartido su perfil.`, href: '/company/opportunities', cta: 'Ver oportunidades' },
    { title: 'Ficha de empresa', text: 'Mantén al día lo que ve el talento y envíalo a revisión.', href: '/company/profile', cta: 'Editar ficha' },
  ];

  return (
    <PortalPage
      title={`Hola, equipo de ${company.name}`}
      intro="Gestiona lo que publicas en BeWay y mira quién responde."
      example="Las cifras de esta pantalla son de ejemplo. Nada de lo que hagas aquí se guarda: el portal se conecta cuando exista la API."
    >
      <Card elevation="none" padding="var(--space-2)">
        <StatStrip items={stats} />
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        {tasks.map((t) => (
          <Card key={t.title} elevation="none" padding="var(--space-6)">
            <div className="flex flex-col items-start gap-4">
              <h2 className="text-h3 font-heading text-fg-heading">{t.title}</h2>
              <p className="text-fg-body">{t.text}</p>
              <NavButton href={t.href} variant="secondary" iconAfter="arrow-right">
                {t.cta}
              </NavButton>
            </div>
          </Card>
        ))}
      </div>
    </PortalPage>
  );
}
