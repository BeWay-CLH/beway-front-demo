import type { Metadata } from 'next';
import { NavButton } from '@/components/NavButton';
import { PortalList } from '@/components/company-portal/PortalList';
import { PortalPage } from '@/components/company-portal/PortalHeader';
import { requireCompanyId } from '@/lib/company-session';
import { formatDate } from '@/lib/format';
import { formatLabel } from '@/components/course/course-labels';
import { getPortalCourses } from '@/lib/services/company-portal';

export const metadata: Metadata = { title: 'Cursos · BeWay', robots: { index: false } };

const status = {
  draft: { label: 'Borrador', tone: 'neutral' },
  published: { label: 'Publicado', tone: 'success' },
  closed: { label: 'Cerrado', tone: 'neutral' },
} as const;

/* Cursos de la empresa (BE-069). El editor es el de Admin CLH con la empresa fijada. */
export default async function CompanyCoursesPage() {
  const { items } = await getPortalCourses(await requireCompanyId());
  return (
    <PortalPage
      title="Cursos"
      intro="Los programas que impartes. La credencial la emite quien la otorga, no el curso."
      example="Nada de lo que hagas aquí se guarda de verdad."
      action={
        <NavButton href="/company/courses/new" icon="plus" variant="secondary">
          Nuevo curso
        </NavButton>
      }
    >
      <PortalList
        label="curso"
        titleHeader="Curso"
        columns={[
          { key: 'format', header: 'Formato', width: '10rem' },
          { key: 'starts', header: 'Empieza', width: '10rem' },
        ]}
        rows={items.map((c) => ({
          id: c.id,
          title: c.title,
          href: `/company/courses/${c.id}/edit`,
          status: status[c.status],
          cells: { format: formatLabel[c.format], starts: c.startsAt ? formatDate(c.startsAt) : '—' },
        }))}
        empty={{ title: 'Aún no tienes cursos', description: 'Crea el primero para formar al talento.' }}
      />
    </PortalPage>
  );
}
