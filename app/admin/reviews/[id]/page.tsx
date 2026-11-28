import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@ds';
import { ReviewDecisions } from '@/components/admin/ReviewDecisions';
import { ModuleView } from '@/components/company/CompanyModules';
import { formatDate, formatList } from '@/lib/format';
import type { CompanyModuleVM } from '@/lib/models/company';
import { MODULE_TITLES } from '@/lib/models/editorial';
import { getReview } from '@/lib/services/editorial';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const review = await getReview(id);
  return {
    title: review ? `Revisión de ${review.companyName} · BeWay` : 'Revisión no encontrada · BeWay',
    robots: { index: false },
  };
}

const hasContent = (m: CompanyModuleVM | null) => Boolean(m?.body?.trim()) || (m?.items?.length ?? 0) > 0;

/* Detalle de un envío (F-04): por cada módulo que cambia, lo publicado y lo que llega. Un id que no existe da 404. */
export default async function ReviewDetailPage({ params }: Props) {
  const { id } = await params;
  const review = await getReview(id);
  if (!review) notFound();

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Panel', href: '/admin/dashboard' },
          { label: 'Revisiones', href: '/admin/reviews' },
          { label: review.companyName },
        ]}
      />

      <header className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between md:gap-8">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{review.companyName}</h1>
          <p className="text-fg-muted">
            Enviado por {review.sentBy} el {formatDate(review.sentAt)}. Cambian: {formatList(review.changedModules.map((k) => MODULE_TITLES[k]))}.
          </p>
        </div>
        <ReviewDecisions reviewId={review.id} companyName={review.companyName} />
      </header>

      <div className="flex flex-col gap-10">
        {review.changes.map((change) => (
          <section key={change.kind} aria-labelledby={`change-${change.kind}`} className="flex flex-col gap-4">
            <h2 id={`change-${change.kind}`} className="text-h3 font-heading text-fg-heading">
              {MODULE_TITLES[change.kind]}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-5">
                <p className="text-sm font-semibold text-fg-muted">Publicado ahora</p>
                {change.before && hasContent(change.before) ? (
                  <ModuleView module={change.before} />
                ) : (
                  <p className="text-fg-muted">Sin contenido publicado.</p>
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-5">
                <p className="text-sm font-semibold text-fg-muted">Con el envío</p>
                <ModuleView module={change.after} />
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
