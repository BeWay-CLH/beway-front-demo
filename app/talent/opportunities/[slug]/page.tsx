import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs, Icon, Photo } from '@ds';
import { NextStepPanel } from '@/components/opportunity/NextStepPanel';
import { closesText, metaText } from '@/components/opportunity/opportunity-labels';
import { StatusBadge } from '@/components/StatusBadge';
import { requireSession } from '@/lib/session';
import { getOpportunityBySlug } from '@/lib/services/opportunities';

type Props = { params: Promise<{ slug: string }> };

/* Página privada: el título solo repite el de la oportunidad. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const o = await getOpportunityBySlug(slug);
  return { title: o ? `${o.title} · BeWay` : 'Oportunidad no encontrada · BeWay', robots: { index: false } };
}

/* Oportunidad (ficha 28): hero de empresa, tres bloques y el lateral "Tu próximo paso". Por móvil, el contenido va primero
   y el lateral después (orden del DOM). Un slug que no existe da 404 dentro del espacio. */
export default async function OpportunityPage({ params }: Props) {
  const { slug } = await params;
  const session = await requireSession();
  const o = await getOpportunityBySlug(slug);
  if (!o) notFound();
  const { company, role, lookingFor, process: steps } = o;

  return (
    <div className="mx-auto flex w-full max-w-290 flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs aria-label="Ruta de navegación" items={[{ label: 'Oportunidades', href: '/talent/opportunities' }, { label: o.title }]} />

      {/* Hero de empresa: banda de marca sin foto de la empresa (el listado no la trae) y logo en chip, como la ficha de empresa. */}
      <header className="flex flex-col">
        <div className="relative">
          <Photo alt="" overlay="none" height="clamp(112px, 16vw, 176px)" radius="var(--radius-lg)" />
          <span className="absolute -bottom-10 left-5 flex size-20 items-center justify-center overflow-hidden rounded-card border border-line-subtle bg-white shadow-card md:left-8">
            {company.logo ? (
              <img src={company.logo} alt={`Logotipo de ${company.name}`} className="max-h-[78%] max-w-[78%] object-contain" />
            ) : (
              <span aria-hidden="true" className="font-heading text-h2 text-fg-heading">{company.name[0]}</span>
            )}
          </span>
        </div>
        <div className="flex flex-col gap-3 px-5 pt-14 md:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-fg-muted">{company.name}</span>
            <StatusBadge tone="neutral">Ejemplo</StatusBadge>
          </div>
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{o.title}</h1>
          <p className="text-fg-muted">{`${metaText(o)} · ${closesText(o)}`}</p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_335px] md:gap-6">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="role" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <h2 id="role" className="text-h3 font-heading text-fg-heading">Tu papel en el equipo.</h2>
            <p className="text-fg-body">{role.intro}</p>
            <ul className="flex flex-col gap-3">
              {role.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-fg-body">
                  <span className="mt-0.5 text-fg-accent">
                    <Icon name="check" size={16} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="looking" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <h2 id="looking" className="text-h3 font-heading text-fg-heading">Lo que buscamos.</h2>
            <ul className="flex flex-col gap-3">
              {lookingFor.map((item) => (
                <li key={item} className="flex items-start gap-3 text-fg-body">
                  <span className="mt-0.5 text-fg-accent">
                    <Icon name="check" size={16} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="process" className="flex flex-col gap-4 rounded-card border border-line-subtle bg-surface-card p-6">
            <h2 id="process" className="text-h3 font-heading text-fg-heading">Cómo sería el proceso.</h2>
            <ol className="flex flex-col gap-3">
              {steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-fg-body">
                  <span className="font-heading text-fg-heading">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside>
          <NextStepPanel userId={session.userId} opportunity={o} />
        </aside>
      </div>
    </div>
  );
}
