import type { Metadata } from 'next';
import Link from 'next/link';
import { EmptyState, Icon } from '@ds';
import { formatDate, formatList } from '@/lib/format';
import { MODULE_TITLES } from '@/lib/models/editorial';
import { getReviewQueue } from '@/lib/services/editorial';

export const metadata: Metadata = { title: 'Revisiones · BeWay', robots: { index: false } };

/* Cola editorial (F-04): envíos pendientes con empresa, quién envió, cuándo y qué módulos cambian. Cada fila va al detalle. */
export default async function ReviewsPage() {
  const queue = await getReviewQueue();

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">Revisiones</h1>
        <p className="text-fg-muted">Envíos de fichas pendientes, del más reciente al más antiguo.</p>
      </header>

      {queue.length === 0 ? (
        <EmptyState
          icon="clipboard-check"
          title="No hay envíos pendientes"
          description="Cuando una empresa envíe cambios en su ficha, aparecerán aquí."
        />
      ) : (
        <ul className="flex flex-col">
          {queue.map((rv) => (
            <li key={rv.id} className="border-t border-line-subtle first:border-t-0">
              <Link
                href={`/admin/reviews/${rv.id}`}
                className="group flex flex-col gap-2 py-5 md:flex-row md:items-center md:justify-between md:gap-6"
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-heading text-h3 text-fg-heading group-hover:underline">{rv.companyName}</span>
                  <span className="text-sm text-fg-muted">
                    Enviado por {rv.sentBy} el {formatDate(rv.sentAt)}
                  </span>
                </span>
                <span className="text-sm text-fg-body">
                  Cambian: {formatList(rv.changedModules.map((k) => MODULE_TITLES[k]))}
                </span>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg-accent">
                  Revisar
                  <Icon name="arrow-right" size={16} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
