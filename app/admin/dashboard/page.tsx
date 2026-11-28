import type { Metadata } from 'next';
import { Alert, Card, StatStrip } from '@ds';
import { NavButton } from '@/components/NavButton';
import { formatCount } from '@/lib/format';
import { getAdminCompanies, getReviewQueue } from '@/lib/services/editorial';

export const metadata: Metadata = { title: 'Admin CLH · BeWay', robots: { index: false } };

/* Inicio del backoffice (F-01). Las cifras salen del fixture editorial y se rotulan como ejemplo. Solo enlaza a lo construido:
   encuestas y cursos (F-05, F-06) aún no existen y no aparecen. */
export default async function AdminDashboard() {
  const [{ counts }, queue] = await Promise.all([getAdminCompanies(), getReviewQueue()]);
  const stats = [
    { value: formatCount(counts.all), label: 'Fichas', icon: 'building-2' },
    { value: formatCount(counts.draft), label: 'Borradores', icon: 'file-text' },
    { value: formatCount(counts['in-review']), label: 'En revisión', icon: 'clipboard-check' },
    { value: formatCount(counts.published), label: 'Publicadas', icon: 'globe' },
    { value: formatCount(counts['changes-requested']), label: 'Cambios pedidos', icon: 'message-square' },
    { value: formatCount(counts.archived), label: 'Archivadas', icon: 'archive' },
  ];
  const pending = queue.length;

  return (
    <div className="mx-auto flex max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h1 font-heading text-fg-heading">Panel de administración</h1>
        <p className="max-w-2xl text-fg-muted">Revisa los envíos de las empresas y mantén al día las fichas del catálogo.</p>
      </header>

      <Alert tone="info" title="Datos de ejemplo">
        Las cifras son de ejemplo. Nada de lo que hagas aquí se guarda: el backoffice se conecta cuando exista la API.
      </Alert>

      <Card elevation="none" padding="var(--space-2)">
        <StatStrip items={stats} />
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card elevation="none" padding="var(--space-6)">
          <div className="flex flex-col items-start gap-4">
            <h2 className="text-h3 font-heading text-fg-heading">Cola editorial</h2>
            <p className="text-fg-body">
              {pending === 0 ? 'No hay envíos pendientes.' : `${pending === 1 ? 'Hay 1 envío' : `Hay ${pending} envíos`} esperando revisión.`}
            </p>
            <NavButton href="/admin/reviews" variant={pending > 0 ? 'primary' : 'secondary'} iconAfter="arrow-right">
              Revisar envíos
            </NavButton>
          </div>
        </Card>

        <Card elevation="none" padding="var(--space-6)">
          <div className="flex flex-col items-start gap-4">
            <h2 className="text-h3 font-heading text-fg-heading">Fichas de empresa</h2>
            <p className="text-fg-body">Edita el contenido de cada ficha y envíalo a revisión antes de publicarlo.</p>
            <NavButton href="/admin/companies" variant="secondary" iconAfter="arrow-right">
              Ver fichas
            </NavButton>
          </div>
        </Card>
      </div>
    </div>
  );
}
