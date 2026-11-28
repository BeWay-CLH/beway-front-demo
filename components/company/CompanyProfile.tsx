import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Alert, Breadcrumbs, Icon, Photo } from '@ds';
import { NavButton } from '@/components/NavButton';
import { PageState } from '@/components/PageState';
import { formatCount, formatDate } from '@/lib/format';
import type { CompanyBrandVM, CompanyDetailVM, CompanySectionVM } from '@/lib/models/company';
import { BrandCover } from './CompanyCover';
import { ModuleSection, SourcesSection } from './CompanyModules';
import { FollowButton } from './FollowButton';

/* Variables de la ficha (DEC-061). Sin marca, los tokens del DS; con marca, los datos de la composición. */
function sheetVars(b?: CompanyBrandVM): CSSProperties {
  const arial = b?.font === 'arial';
  return {
    '--brand-display': arial ? 'Arial, Helvetica, sans-serif' : 'var(--font-display)',
    '--brand-body': arial ? 'Arial, Helvetica, sans-serif' : 'var(--font-body)',
    '--brand-base': b?.palette.base,
    '--brand-cta': b?.palette.cta,
    '--brand-cta-text': b?.palette.ctaText,
    '--brand-hero-h': b ? `${b.heroHeight}px` : undefined,
    '--brand-h1-size': b ? `${b.h1.size}px` : undefined,
    '--brand-h1-lh': b ? String(b.h1.lineHeight / b.h1.size) : undefined,
    '--brand-h1-weight': b?.h1.weight,
    fontFamily: 'var(--brand-body)',
  } as CSSProperties;
}

/* Ficha continua con anclas (DEC-060, cambia DEC-031): sin pestañas. Cada bloque va en su orden real; el menú local
   lleva a los bloques en su orden propio. Sin marca usa la cabecera genérica con foto y logo en chip. */
export function CompanyProfile({
  company,
  userId,
  homeHref,
}: {
  company: CompanyDetailVM;
  userId?: string;
  homeHref: string;
}) {
  const blocks = company.sections ?? company.modules;
  const local = (company.localMenu ? company.localMenu.map((k) => blocks.find((m) => m.kind === k)) : blocks).filter(
    (m): m is CompanySectionVM => Boolean(m),
  );
  const firstBlock = local.find((m) => m.kind !== 'summary' && !m.pending);
  const ctaHref = firstBlock ? `#${firstBlock.kind}` : undefined;

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-6 px-4 py-6 md:px-6 md:py-8" style={sheetVars(company.brand)}>
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[{ label: 'Inicio', href: homeHref }, { label: 'Empresas', href: '/companies' }, { label: company.name }]}
      />

      {company.brand ? (
        <BrandCover company={company} brand={company.brand} ctaHref={ctaHref} />
      ) : (
        <header className="flex flex-col">
          <div className="relative">
            <Photo
              src={company.cover}
              alt=""
              overlay={company.cover ? 'hero' : 'none'}
              height="clamp(112px, 16vw, 176px)"
              radius="var(--radius-lg)"
            />
            <span className="absolute -bottom-10 left-5 flex size-20 items-center justify-center overflow-hidden rounded-card border border-line-subtle bg-white shadow-card md:left-8">
              {company.logo ? (
                <img src={company.logo} alt={`Logotipo de ${company.name}`} className="max-h-[78%] max-w-[78%] object-contain" />
              ) : (
                <span aria-hidden="true" className="font-heading text-h2 text-brand-dark">{company.name[0]}</span>
              )}
            </span>
          </div>

          <div className="flex flex-col gap-3 px-5 pt-14 md:px-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{company.name}</h1>
              <p className="flex items-center gap-2 text-sm text-fg-muted">
                <Icon name={company.categoryIcon} size={16} />
                {company.category}
              </p>
            </div>
            <p className="max-w-[68ch] text-fg-body">{company.description}</p>
          </div>
        </header>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <FollowButton
          companyId={company.id}
          companyName={company.name}
          userId={userId}
          initialFollowing={company.isFollowing}
          variant={company.brand ? 'secondary' : 'primary'}
        />
      </div>

      {company.isStale ? (
        <Alert tone="warning" title="Información pendiente de revisión">
          Esta ficha se revisó por última vez el {formatDate(company.lastReviewedAt)}. Puede que algunos datos hayan cambiado.
        </Alert>
      ) : null}

      {company.stats.length > 0 ? (
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {company.stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-2 rounded-card border border-line-subtle bg-surface-card p-5">
              <dt className="flex items-center gap-2 text-sm text-fg-muted">
                <Icon name={s.icon} size={16} />
                {s.label}
              </dt>
              <dd className="font-heading text-h2 tabular-nums text-fg-heading">{formatCount(s.value)}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {local.length > 0 ? (
        <nav aria-label="Secciones de la ficha" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex w-max gap-6 border-b border-line-subtle pb-3 text-sm md:w-auto md:flex-wrap">
            {local.map((m) => (
              <li key={m.kind}>
                <a href={`#${m.kind}`} className="whitespace-nowrap text-link underline-offset-4 hover:text-link-hover hover:underline">
                  {m.title}
                </a>
              </li>
            ))}
            {company.sources.length > 0 ? (
              <li>
                <a href="#sources" className="whitespace-nowrap text-link underline-offset-4 hover:text-link-hover hover:underline">
                  Fuentes
                </a>
              </li>
            ) : null}
          </ul>
        </nav>
      ) : null}

      {blocks.length > 0 ? (
        <div className="flex flex-col">
          {blocks.map((m) => (
            <ModuleSection key={m.kind} module={m} sources={company.sources} branded={Boolean(company.brand)} />
          ))}
          {company.sources.length > 0 ? <SourcesSection sources={company.sources} /> : null}
        </div>
      ) : (
        <PageState
          kind="empty"
          title="Esta ficha todavía no tiene contenido"
          description="Estamos preparándola. Mientras tanto, puedes explorar otras empresas del ecosistema."
          action={
            <NavButton href="/companies" variant="secondary" icon="building-2">
              Ver empresas
            </NavButton>
          }
        />
      )}

      <aside aria-label="Sobre esta ficha" className="flex flex-col gap-2 border-t border-line-subtle pt-6 text-sm text-fg-muted">
        <p>
          Última revisión: {formatDate(company.lastReviewedAt)}.{' '}
          {company.sources.length > 0
            ? 'Reunimos esta información de fuentes públicas.'
            : 'Contenido de ejemplo, pendiente de datos reales.'}{' '}
          Si algo no es correcto,{' '}
          <Link href="/contact" className="text-link underline hover:text-link-hover">
            escríbenos
          </Link>
          .
        </p>
        <p>Si sigues a una empresa, verás sus encuestas en tu espacio.</p>
        <p>Textos provisionales, pendientes de revisión legal.</p>
      </aside>
    </div>
  );
}
