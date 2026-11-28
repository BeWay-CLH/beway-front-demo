import { Icon } from '@ds';
import type { ReactNode } from 'react';
import type { ChallengeDetailVM } from '@/lib/models/challenge';

/* Cabecera de detalle de challenge y miniproyecto (fichas 17 y 20): el hero con el color corporativo, el logo en una ficha blanca,
   una etiqueta y el título. Sin participación ni acciones: eso va en el lateral. */
export function ChallengeHero({ challenge, eyebrow }: { challenge: ChallengeDetailVM; eyebrow: string }) {
  return (
    <section className="flex flex-col gap-6 rounded-card bg-surface-inverse p-6 text-fg-on-inverse md:p-10">
      <span className="flex h-12 w-fit items-center rounded-control border border-line-subtle bg-white px-3">
        <img src={challenge.company.logo} alt={`Logotipo de ${challenge.company.name}`} className="max-h-8 w-auto max-w-32 object-contain" />
      </span>
      <div className="flex max-w-3xl flex-col gap-3">
        <p className="text-sm font-semibold uppercase tracking-eyebrow text-fg-on-inverse-muted">{eyebrow}</p>
        <h1 className="font-heading text-h2 md:text-h1">{challenge.title}</h1>
        <p className="text-fg-on-inverse-muted">{challenge.summary}</p>
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-line-subtle py-6 first:border-t-0 first:pt-0">
      <h2 className="font-heading text-h3 text-fg-heading">{title}</h2>
      {children}
    </section>
  );
}

/* Briefing en tres bloques: el punto de partida, lo que se entrega y cómo se revisa. Lo referencia el enlace "Ver briefing". */
export function ChallengeBriefing({ challenge }: { challenge: ChallengeDetailVM }) {
  return (
    <div id="briefing" className="flex min-w-0 scroll-mt-36 flex-col">
      <Block title="El punto de partida.">
        <p className="max-w-prose text-fg-body">{challenge.startingPoint}</p>
      </Block>
      <Block title="Lo que vas a entregar.">
        <ul className="flex flex-col gap-3">
          {challenge.deliverables.map((item) => (
            <li key={item} className="flex items-start gap-3 text-fg-body">
              <span className="mt-0.5 flex-none text-fg-muted">
                <Icon name="check" size={16} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </Block>
      <Block title="Cómo se revisa.">
        <p className="max-w-prose text-fg-body">{challenge.review}</p>
      </Block>
    </div>
  );
}
