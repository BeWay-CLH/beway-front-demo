import type { MouseEvent } from 'react';
import { Button, Icon } from '@ds';
import { NavButton } from '@/components/NavButton';
import type { ActivityRowVM } from '@/lib/models/dashboard';
import type { ProfileVisibility } from '@/lib/models/profile';

/* Columna lateral del perfil (ficha 23): recomendación teal, ocho cifras reales de actividad y la visibilidad con su
   previsualización. La visibilidad se cambia en Ajustes; aquí solo se lee. */
const card = 'flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6';

export function ProfileSideRail({
  recommendation,
  visibility,
  activity,
  unsaved,
  onPreview,
}: {
  recommendation: string;
  visibility: ProfileVisibility;
  activity: ActivityRowVM[];
  /* Hay cambios sin guardar: el enlace a Ajustes los descartaría, así que se avisa antes. */
  unsaved: boolean;
  onPreview: (event: MouseEvent<HTMLElement>) => void;
}) {
  const isPublic = visibility === 'public';
  return (
    <aside aria-label="Mi perfil" className="flex min-w-0 flex-col gap-6">
      <div className="flex gap-3 rounded-card border border-line-accent bg-surface-accent-subtle p-5">
        <span className="flex-none text-accent-teal-strong">
          <Icon name="sparkles" size={20} />
        </span>
        <p className="text-sm text-fg-body">{recommendation}</p>
      </div>

      <section aria-labelledby="activity-title" className={card}>
        <h2 id="activity-title" className="font-heading text-h3 text-fg-heading">Mi actividad en BEWAY</h2>
        <dl className="flex flex-col">
          {activity.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 border-t border-line-subtle py-2.5 first:border-t-0 first:pt-0">
              <dt className="text-sm text-fg-body">{row.label}</dt>
              <dd className="text-sm font-semibold tabular-nums text-fg-heading">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="visibility-title" className={card}>
        <h2 id="visibility-title" className="font-heading text-h3 text-fg-heading">Visibilidad de mi perfil</h2>
        <ul className="flex flex-col gap-3">
          <li className="flex items-start gap-3 text-sm text-fg-body">
            <span className="flex-none text-fg-muted">
              <Icon name={isPublic ? 'check' : 'eye-off'} size={18} />
            </span>
            {isPublic ? 'Perfil público: lo ve quien tenga el enlace.' : 'Perfil privado: solo lo ves tú.'}
          </li>
          <li className="flex items-start gap-3 text-sm text-fg-body">
            <span className="flex-none text-fg-muted">
              <Icon name="check" size={18} />
            </span>
            La previsualización usa los datos de este formulario, también los que aún no guardas.
          </li>
        </ul>
        <Button type="button" variant="outline" icon="eye" onClick={onPreview} className="self-start">
          Previsualizar perfil
        </Button>
        <NavButton href="/talent/settings" variant="ghost" iconAfter="arrow-right" className="-ml-4 self-start">
          Cambiar visibilidad en Ajustes
        </NavButton>
        {unsaved ? <p className="text-sm text-fg-muted">Guarda antes de salir: perderás los cambios.</p> : null}
      </section>
    </aside>
  );
}
