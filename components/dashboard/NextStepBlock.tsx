import { Icon } from '@ds';
import { NavButton } from '@/components/NavButton';
import type { NextStepVM } from '@/lib/models/dashboard';

/* Bloque navy "Próximo paso" (ficha 21): icono, título, empresa o detalle, progreso horizontal y un único botón blanco.
   El texto sale del estado real: un curso con bloques hechos en servidor, o el siguiente apartado del perfil. Nunca
   sugiere progreso guardado en el navegador (ver `lib/services/dashboard.ts`). */
export function NextStepBlock({ step }: { step: NextStepVM }) {
  const isCourse = step.kind === 'course';
  const label = isCourse ? `${step.done} de ${step.total} bloques` : `Perfil al ${step.percent} %`;

  return (
    <section
      aria-labelledby="next-title"
      className="flex flex-col gap-6 rounded-card bg-surface-inverse-alt p-6 text-fg-on-inverse md:flex-row md:items-center md:gap-8 md:p-8"
    >
      <span className="flex size-12 flex-none items-center justify-center rounded-control bg-fg-on-inverse/10">
        <Icon name={isCourse ? 'play' : 'user-round'} size={24} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold tracking-wide text-fg-on-inverse-muted uppercase">Próximo paso</span>
          <h2 id="next-title" className="font-heading text-h3 text-fg-on-inverse">{step.title}</h2>
          <p className="text-sm text-fg-on-inverse-muted">{isCourse ? step.company : step.description}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 text-xs text-fg-on-inverse-muted">
            <span>{label}</span>
            <span className="tabular-nums">{`${step.percent} %`}</span>
          </div>
          <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={step.percent}
            className="h-1.5 overflow-hidden rounded-tiny bg-fg-on-inverse/20"
          >
            <div className="h-full bg-accent-teal" style={{ width: `${step.percent}%` }} />
          </div>
        </div>
      </div>
      <NavButton href={step.href} variant="secondary" onInverse iconAfter="arrow-right" className="self-start md:self-center">
        {step.cta}
      </NavButton>
    </section>
  );
}
