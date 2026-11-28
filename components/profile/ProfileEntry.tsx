import { formatPeriod } from '@/lib/format';
import type { EducationVM, ExperienceVM } from '@/lib/models/profile';

/* Una fila de experiencia o formación. La usan la vista pública y la vista para empresas: una sola forma. */
export function ProfileEntry({ item }: { item: ExperienceVM | EducationVM }) {
  const isExperience = 'role' in item;
  const title = isExperience ? item.role : item.title;
  const detail = isExperience ? item.organization : item.institution;
  return (
    <li className="flex flex-col gap-1 border-t border-line-subtle py-4 first:border-t-0 first:pt-0 md:flex-row md:items-baseline md:justify-between md:gap-6">
      <div className="flex flex-col gap-1">
        <span className="font-semibold text-fg-heading">{title || 'Sin título'}</span>
        <span className="text-sm text-fg-muted">{detail}</span>
      </div>
      <span className="text-sm tabular-nums text-fg-muted">{formatPeriod(item.start, item.end)}</span>
    </li>
  );
}
