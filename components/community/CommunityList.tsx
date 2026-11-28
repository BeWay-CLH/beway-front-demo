import Link from 'next/link';
import { NavButton } from '@/components/NavButton';
import { SearchCompanyFilters } from '@/components/SearchCompanyFilters';
import { formatCount, formatDate } from '@/lib/format';
import type { CommunityFilter, CommunityTopicVM } from '@/lib/models/community';

const repliesText = (n: number) => (n === 0 ? 'Sin respuestas' : n === 1 ? '1 respuesta' : `${formatCount(n)} respuestas`);

/* Lista de conversaciones (BE-051). `topics` son las que pasan el buscador y la empresa de la URL; `total`, todas, para el resumen. */
export function CommunityList({
  topics,
  total,
  companies,
  filter,
}: {
  topics: CommunityTopicVM[];
  total: number;
  companies: { slug: string; name: string }[];
  filter: CommunityFilter;
}) {
  const filtered = Boolean(filter.q || filter.company);

  return (
    <div className="flex flex-col gap-6">
      <SearchCompanyFilters
        filter={filter}
        companies={companies}
        idPrefix="community"
        placeholder="Busca por tema, empresa o autor"
      />

      {filtered ? (
        <p className="text-sm text-fg-muted" aria-live="polite">{`Mostrando ${topics.length} de ${total} conversaciones`}</p>
      ) : null}

      {topics.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {topics.map((t) => (
            <li key={t.id} className="flex flex-col gap-3 rounded-card border border-line-subtle bg-surface-card p-5">
              <h2 className="text-h3 font-heading text-fg-heading">
                <Link href={`/talent/community/${t.slug}`} className="transition-control hover:text-fg-accent">
                  {t.title}
                </Link>
              </h2>
              <p className="text-sm text-fg-body">{t.excerpt}</p>
              <p className="text-sm text-fg-muted">{`${t.topic} · ${t.author} · ${formatDate(t.createdAt)} · ${repliesText(t.replyCount)}`}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-fg-body">
            {filtered ? 'No hay conversaciones con estos filtros.' : 'Todavía no hay conversaciones. Cuando alguien abra una, la verás aquí.'}
          </p>
          {filtered ? (
            <NavButton href="/talent/community" variant="ghost" icon="x" className="-ml-4">
              Limpiar filtros
            </NavButton>
          ) : null}
        </div>
      )}
    </div>
  );
}
