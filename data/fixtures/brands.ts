import type { CompanyBrandVM, CompanyModuleVM, CompanyRecord, CompanySectionKind, CompanySectionVM } from '@/lib/models/company';
import { logo } from './logo';

/* Las 17 marcas de la guía (fase 03, anexo). Datos ficticios: nombres reales (DEC-043), textos y contenido de
   ejemplo. Logos y portadas son placeholders TODO(seed): color e iniciales vía `logo()`, nunca logos dibujados.
   Cada ficha tiene su composición (`brand.layout`), paleta, tipografía, altura de hero, H1, orden real de bloques
   (`sections`) y menú local (`localMenu`), según la tabla del anexo.
   Ningún bloque lleva contenido aquí: todos entran `pending` ("Próximamente") y `lib/services/companies.ts` decide
   con los catálogos reales cuáles tienen registros y enlazan. Sin cifras inventadas: Retos y Vacantes salen de
   los catálogos (o "—"), no de este fichero. */

const TITLE: Partial<Record<CompanySectionKind, string>> = {
  courses: 'Certificaciones',
  challenges: 'Challenges',
  miniprojects: 'Miniproyectos',
  opportunities: 'Oportunidades profesionales',
  surveys: 'Encuestas',
  ambassadors: 'Embajadores',
  ecommerce: 'Ecommerce',
  services: 'Servicios',
  tools: 'Herramientas',
  ecosystem: 'Ecosistema',
  scholarships: 'Becas y ventajas',
};

type Spec = {
  slug: string;
  name: string;
  category: string;
  categoryIcon: string;
  about: string;
  sector: string;
  seat: string;
  brand: CompanyBrandVM;
  /* Orden real de los bloques (con título opcional). */
  sections: Array<[CompanySectionKind, string?]>;
  /* Orden del menú local (el de la guía, que no siempre coincide con el orden real). */
  localMenu: CompanySectionKind[];
};

/* Iniciales de las palabras con mayúscula ("Centro de Estudios Garrigues" → "CEG"); en una palabra, sus tres primeras letras. */
const initials = (name: string) => {
  const words = name.replace(/[^A-Za-zÀ-ÿ\s]/g, '').split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words.filter((w) => /^[A-ZÀ-Þ]/.test(w)).map((w) => w[0]) : [...words[0].slice(0, 3)];
  return letters.join('').toUpperCase().slice(0, 3);
};

function sectionsFor(s: Spec): CompanySectionVM[] {
  return s.sections.map(([kind, title]) => {
    if (kind === 'summary') {
      return {
        kind,
        title: title ?? `Sobre ${s.name}`,
        body: s.about,
        items: [
          { label: 'Sector', value: s.sector },
          { label: 'Sede central', value: s.seat },
        ],
      };
    }
    return { kind, title: title ?? TITLE[kind] ?? kind, pending: true };
  });
}

function recordFor(s: Spec): CompanyRecord {
  const sections = sectionsFor(s);
  /* Sobre fondo oscuro, el placeholder de logo va en color de acción; el resto, en el color base. */
  const onDark = s.brand.layout === 'field-mark' || s.brand.layout === 'mark-right';
  return {
    id: `cmp-${s.slug}`,
    slug: s.slug,
    name: s.name,
    category: s.category,
    categoryIcon: s.categoryIcon,
    description: s.about,
    logo: logo(initials(s.name), onDark ? s.brand.palette.cta : s.brand.palette.base),
    stats: [],
    status: 'published',
    lastReviewedAt: '2026-11-10',
    modules: sections.filter((m): m is CompanyModuleVM => m.kind === 'summary'),
    sections,
    sources: [],
    brand: s.brand,
    localMenu: s.localMenu,
  };
}

const specs: Spec[] = [
  {
    slug: 'instituto-bme',
    name: 'Instituto BME',
    category: 'Finanzas',
    categoryIcon: 'landmark',
    about: 'Formación del mercado financiero español: cursos, retos y miniproyectos para quien quiere entrar en bolsa.',
    sector: 'Formación financiera',
    seat: 'Madrid',
    brand: {
      layout: 'full',
      palette: { base: '#07182F', cta: '#0751A0', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 592,
      h1: { size: 68, lineHeight: 72.76, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecommerce']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecommerce', 'opportunities', 'surveys'],
  },
  {
    slug: 'mcgraw-hill',
    name: 'McGraw Hill',
    category: 'Educación',
    categoryIcon: 'book-open',
    about: 'Editorial educativa con catálogo propio y retos para estudiantes de último curso.',
    sector: 'Edición educativa',
    seat: 'Nueva York',
    brand: {
      layout: 'mark-right',
      palette: { base: '#0D0D10', cta: '#E51620', ctaText: '#FFFFFF' },
      font: 'arial',
      heroHeight: 550,
      h1: { size: 64, lineHeight: 68.48, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecommerce', 'Catálogo editorial']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecommerce', 'opportunities', 'surveys'],
  },
  {
    slug: 'garrigues',
    name: 'Centro de Estudios Garrigues',
    category: 'Derecho',
    categoryIcon: 'scale',
    about: 'Centro de formación jurídica y empresarial con cursos y un caso práctico de derecho para profesionales.',
    sector: 'Formación jurídica',
    seat: 'Madrid',
    brand: {
      layout: 'strip',
      palette: { base: '#111B22', cta: '#E8E0D3', ctaText: '#111B22' },
      font: 'brand',
      heroHeight: 599.21,
      h1: { size: 64, lineHeight: 68.48, weight: 800 },
    },
    /* Grados y másteres enlazan fuera solo si el dato trae URL real: aquí no la trae, así que es "Próximamente". */
    sections: [['summary', 'El Centro'], ['courses'], ['challenges', 'Caso jurídico'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecommerce', 'Grados y másteres']],
    localMenu: ['summary', 'courses', 'challenges', 'ambassadors', 'opportunities', 'surveys'],
  },
  {
    slug: 'google',
    name: 'Google',
    category: 'Tecnología',
    categoryIcon: 'cpu',
    about: 'Compañía de tecnología que propone a la comunidad un reto de 72 horas y tres miniproyectos abiertos.',
    sector: 'Tecnología',
    seat: 'Mountain View',
    brand: {
      layout: 'mark-right',
      palette: { base: '#101114', cta: '#1A73E8', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 560,
      h1: { size: 44, lineHeight: 51.04, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'Flash Challenge 72 h'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['tools']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'tools', 'opportunities', 'surveys'],
  },
  {
    slug: 'ibm',
    name: 'IBM',
    category: 'Tecnología',
    categoryIcon: 'cpu',
    about: 'Consultoría tecnológica con hackathons de inteligencia artificial y recursos abiertos a la comunidad.',
    sector: 'Consultoría tecnológica',
    seat: 'Armonk',
    brand: {
      layout: 'field-mark',
      palette: { base: '#001141', cta: '#0F62FE', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 610.52,
      h1: { size: 59, lineHeight: 64.31, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'Watsonx Hackathons'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors', 'Embajadoras'], ['ecosystem', 'Recursos IBM']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecosystem', 'opportunities', 'surveys'],
  },
  {
    slug: 'auren',
    name: 'Auren',
    category: 'Consultoría',
    categoryIcon: 'briefcase',
    about: 'Firma de servicios profesionales con retos de consultoría y miniproyectos para equipos jóvenes.',
    sector: 'Servicios profesionales',
    seat: 'Madrid',
    brand: {
      layout: 'mark-right',
      palette: { base: '#0D0D10', cta: '#E2231A', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 550,
      h1: { size: 64, lineHeight: 68.48, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['services', 'Servicios Auren']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'services', 'opportunities', 'surveys'],
  },
  {
    slug: 'pwc',
    name: 'PwC',
    category: 'Consultoría',
    categoryIcon: 'briefcase',
    about: 'Red de firmas de auditoría y consultoría con un reto de entrada y miniproyectos sobre casos reales.',
    sector: 'Auditoría y consultoría',
    seat: 'Madrid',
    brand: {
      layout: 'mark-right',
      palette: { base: '#151515', cta: '#FD5108', ctaText: '#151515' },
      font: 'brand',
      heroHeight: 580,
      h1: { size: 62, lineHeight: 66.34, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['services', 'Explora PwC']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'services', 'opportunities', 'surveys'],
  },
  {
    slug: 'deloitte',
    name: 'Deloitte',
    category: 'Consultoría',
    categoryIcon: 'briefcase',
    about: 'Firma de auditoría y servicios financieros con un reto financiero y programas de auditoría para talento junior.',
    sector: 'Auditoría',
    seat: 'Londres',
    brand: {
      layout: 'field-mark',
      palette: { base: '#101410', cta: '#86BC25', ctaText: '#101410' },
      font: 'brand',
      heroHeight: 590.1,
      h1: { size: 62.64, lineHeight: 67.02, weight: 800 },
    },
    sections: [['summary'], ['courses', 'Auditoría financiera'], ['challenges', 'Financial Challenge'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['services']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'services', 'opportunities', 'surveys'],
  },
  {
    slug: 'santander',
    name: 'Banco Santander',
    category: 'Finanzas',
    categoryIcon: 'landmark',
    about: 'Banco con un reto de finanzas abiertas y becas para talento universitario. Sin miniproyectos publicados.',
    sector: 'Banca',
    seat: 'Madrid',
    brand: {
      layout: 'tilted-card',
      palette: { base: '#141519', cta: '#EC0000', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 557.98,
      h1: { size: 63, lineHeight: 68.67, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'Challenge Openbank'], ['opportunities'], ['surveys'], ['ambassadors'], ['scholarships', 'Becas y ventajas']],
    localMenu: ['summary', 'courses', 'challenges', 'ambassadors', 'scholarships', 'opportunities', 'surveys'],
  },
  {
    slug: 'revolut',
    name: 'Revolut',
    category: 'Finanzas',
    categoryIcon: 'landmark',
    about: 'Banca digital con un campus challenge y tres miniproyectos para perfiles de producto y datos.',
    sector: 'Banca digital',
    seat: 'Londres',
    brand: {
      layout: 'field-mark',
      palette: { base: '#070B15', cta: '#1652F0', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 605,
      h1: { size: 67.68, lineHeight: 71.74, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'Campus Challenge'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['services']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'services', 'opportunities', 'surveys'],
  },
  {
    slug: 'loreal',
    name: "L'Oréal",
    category: 'Consumo',
    categoryIcon: 'shopping-bag',
    about: 'Grupo de belleza con un reto de marca, tres miniproyectos y un catálogo de sus marcas.',
    sector: 'Belleza',
    seat: 'París',
    brand: {
      layout: 'plate',
      palette: { base: '#161616', cta: '#FFFFFF', ctaText: '#161616' },
      font: 'brand',
      heroHeight: 600,
      h1: { size: 64, lineHeight: 69.76, weight: 750 },
      ctaInverse: true,
    },
    sections: [['summary'], ['courses'], ['challenges', 'Brandstorm'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors', 'Embajadoras'], ['ecosystem', 'Sus marcas']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecosystem', 'opportunities', 'surveys'],
  },
  {
    slug: 'mckinsey',
    name: 'McKinsey & Company',
    category: 'Consultoría',
    categoryIcon: 'briefcase',
    about: 'Consultora estratégica con un reto individual y tres miniproyectos sobre estrategia y datos.',
    sector: 'Consultoría estratégica',
    seat: 'Nueva York',
    brand: {
      layout: 'plate',
      palette: { base: '#051C2C', cta: '#2251FF', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 623.84,
      h1: { size: 64.8, lineHeight: 69.98, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'Challenge individual'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecosystem', 'Ecosistema McKinsey']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecosystem', 'opportunities', 'surveys'],
  },
  {
    slug: 'netflix',
    name: 'Netflix',
    category: 'Medios',
    categoryIcon: 'tv',
    about: 'Plataforma de entretenimiento con cursos de producción, retos internos y una tienda de merchandising.',
    sector: 'Entretenimiento',
    seat: 'Los Gatos',
    brand: {
      layout: 'mark-right',
      palette: { base: '#0D0D10', cta: '#E50914', ctaText: '#FFFFFF' },
      font: 'brand',
      heroHeight: 565,
      h1: { size: 61, lineHeight: 65.27, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecommerce', 'Netflix Shop']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecommerce', 'opportunities', 'surveys'],
  },
  {
    slug: 'silbon',
    name: 'SILBON',
    category: 'Moda',
    categoryIcon: 'shirt',
    about: 'Marca editorial de moda con sede frente al Duomo, un reto de colección y tres miniproyectos.',
    sector: 'Moda',
    seat: 'Milán',
    brand: {
      layout: 'plate',
      palette: { base: '#102638', cta: '#FFFFFF', ctaText: '#102638' },
      font: 'arial',
      heroHeight: 639.72,
      h1: { size: 68, lineHeight: 72.08, weight: 800 },
      ctaInverse: true,
    },
    sections: [['summary'], ['courses'], ['challenges', 'Next Collection Challenge'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecommerce', 'Tienda']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecommerce', 'opportunities', 'surveys'],
  },
  {
    slug: 'atresmedia',
    name: 'Atresmedia',
    category: 'Medios',
    categoryIcon: 'tv',
    about: 'Grupo audiovisual con dos cursos, el Efecto MIL y tres miniproyectos de contenidos.',
    sector: 'Audiovisual',
    seat: 'Madrid',
    brand: {
      layout: 'color-block',
      palette: { base: '#111B23', cta: '#72D9DF', ctaText: '#111B23' },
      font: 'brand',
      heroHeight: 585.83,
      h1: { size: 61.92, lineHeight: 65.64, weight: 800 },
    },
    sections: [['summary'], ['courses', 'Cursos'], ['challenges', 'Efecto MIL'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['ecosystem', 'Explora Atresmedia']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'ecosystem', 'opportunities', 'surveys'],
  },
  {
    slug: 'heineken',
    name: 'HEINEKEN',
    category: 'Consumo',
    categoryIcon: 'shopping-bag',
    about: 'Cervecera con una fábrica abierta a retos de producción y tres miniproyectos de operaciones.',
    sector: 'Consumo',
    seat: 'Ámsterdam',
    brand: {
      layout: 'color-block',
      palette: { base: '#002718', cta: '#C3ED9F', ctaText: '#002718' },
      font: 'brand',
      heroHeight: 570,
      h1: { size: 64.8, lineHeight: 69.34, weight: 700 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'Brewhouse'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['services', 'Recursos de la compañía']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'services', 'opportunities', 'surveys'],
  },
  {
    slug: 'mapfre',
    name: 'Mapfre',
    category: 'Seguros',
    categoryIcon: 'shield',
    about: 'Aseguradora con un reto de análisis de siniestros y tres miniproyectos de seguros.',
    sector: 'Seguros',
    seat: 'Majadahonda',
    brand: {
      layout: 'plate',
      palette: { base: '#211317', cta: '#FF002D', ctaText: '#211317' },
      font: 'brand',
      heroHeight: 590,
      h1: { size: 62.64, lineHeight: 67.65, weight: 800 },
    },
    sections: [['summary'], ['courses'], ['challenges', 'bugaMAP'], ['miniprojects'], ['opportunities'], ['surveys'], ['ambassadors'], ['services', 'Explora Mapfre']],
    localMenu: ['summary', 'courses', 'challenges', 'miniprojects', 'ambassadors', 'services', 'opportunities', 'surveys'],
  },
];

export const brandRecords: CompanyRecord[] = specs.map(recordFor);
