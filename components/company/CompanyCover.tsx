import { Button, Icon } from '@ds';
import type { CompanyBrandVM, CompanyDetailVM } from '@/lib/models/company';

/* Cabecera de marca (DEC-061, no es el Hero genérico del DS): una de las siete composiciones de la guía. Color, tipografía, altura y H1 vienen de datos
   como variables CSS (las pone CompanyProfile). Sin foto todavía: el fondo es el color base de la marca (placeholder
   TODO(seed)). Todos los fondos dan más de 15:1 con texto blanco, así que el título va sobre el fondo, no debajo. */

const SIDE_VISUAL = ['mark-right', 'field-mark', 'tilted-card', 'color-block'];

function LogoImage({ company }: { company: CompanyDetailVM }) {
  return company.logo ? (
    <img src={company.logo} alt={`Logotipo de ${company.name}`} className="max-h-24 w-auto max-w-full object-contain" />
  ) : null;
}

function Visual({ layout, company }: { layout: CompanyBrandVM['layout']; company: CompanyDetailVM }) {
  switch (layout) {
    case 'field-mark':
      return company.logo ? (
        <img src={company.logo} alt="" aria-hidden="true" className="w-full max-w-md justify-self-end opacity-20 select-none" />
      ) : null;
    case 'mark-right':
      return (
        <div className="flex items-center justify-center p-10">
          <LogoImage company={company} />
        </div>
      );
    case 'tilted-card':
      return (
        <div className="flex -rotate-3 items-center justify-center rounded-card p-10 shadow-card" style={{ background: 'var(--white)' }}>
          <LogoImage company={company} />
        </div>
      );
    case 'color-block':
      return (
        <div className="flex items-center justify-center rounded-card p-10" style={{ background: 'var(--brand-cta)' }}>
          <LogoImage company={company} />
        </div>
      );
    default:
      return (
        <div className="flex items-center justify-center rounded-card p-10 shadow-card" style={{ background: 'var(--white)' }}>
          <LogoImage company={company} />
        </div>
      );
  }
}

export function BrandCover({ company, brand, ctaHref }: { company: CompanyDetailVM; brand: CompanyBrandVM; ctaHref?: string }) {
  const { layout } = brand;
  const hasSide = SIDE_VISUAL.includes(layout);

  return (
    <header
      className="relative isolate flex flex-col overflow-hidden rounded-card text-fg-on-inverse md:min-h-[var(--brand-hero-h)]"
      style={{ background: 'var(--brand-base)' }}
    >
      <div
        className={`grid flex-1 content-center gap-8 p-6 md:p-12 ${hasSide ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-center md:gap-12' : ''}`}
      >
        <div className="flex min-w-0 flex-col gap-5">
          {(layout === 'plate' || layout === 'full') && company.logo ? (
            <span className="flex w-fit items-center rounded-control p-3" style={{ background: 'var(--white)' }}>
              <img src={company.logo} alt={`Logotipo de ${company.name}`} className="h-10 w-auto" />
            </span>
          ) : null}
          <div className="flex flex-col gap-3">
            <h1
              className="max-w-[18ch] text-fg-on-inverse"
              style={{
                fontFamily: 'var(--brand-display)',
                fontSize: 'clamp(2rem, 6vw, var(--brand-h1-size))',
                lineHeight: 'var(--brand-h1-lh)',
                fontWeight: 'var(--brand-h1-weight)',
              }}
            >
              {company.name}
            </h1>
            <p className="flex items-center gap-2 text-sm text-fg-on-inverse-muted">
              <Icon name={company.categoryIcon} size={16} />
              {company.category}
            </p>
          </div>
          {ctaHref ? (
            brand.ctaInverse ? (
              <Button href={ctaHref} variant="secondary" onInverse className="w-fit">
                Ver contenido
              </Button>
            ) : (
              <Button
                href={ctaHref}
                className="w-fit"
                style={{ background: 'var(--brand-cta)', color: 'var(--brand-cta-text)', borderColor: 'var(--brand-cta-text)' }}
              >
                Ver contenido
              </Button>
            )
          ) : null}
        </div>
        {hasSide ? <Visual layout={layout} company={company} /> : null}
      </div>

      {layout === 'strip' ? (
        <div className="flex items-center gap-4 px-6 py-4 md:px-12" style={{ background: 'var(--brand-cta)', color: 'var(--brand-cta-text)' }}>
          {company.logo ? <img src={company.logo} alt="" aria-hidden="true" className="h-8 w-auto" /> : null}
          <span className="font-semibold">{company.category}</span>
        </div>
      ) : null}
    </header>
  );
}
