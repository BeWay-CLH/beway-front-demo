/* View Models de empresa del frontend. Cuando exista la API, un adapter traduce sus DTO a estos tipos (ARCHITECTURE §4). */

export type CompanyStatVM = { icon: string; value: number; label: string };

/* Una de las cinco cifras de la tarjeta (ficha 04). value null = "—": el dato no aplica o no existe todavía. */
export type CompanyMetricVM = {
  key: 'certificaciones' | 'challenges' | 'encuestas' | 'miniproyectos' | 'oportunidades';
  label: string;
  value: number | null;
};

/* Tarjeta del catálogo (BE-008). Máximo cinco cifras: es lo que admite `CompanyCard`. */
export type CompanyCardVM = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryIcon: string;
  description: string;
  logo?: string;
  cover?: string;
  stats: CompanyStatVM[];
  /* Las cinco cifras de la guía, en orden. Si falta, la tarjeta usa `stats`. */
  metrics?: CompanyMetricVM[];
};

/* Módulos de la ficha genérica (DEC-020). Vista propia para cada uno. */
export type CompanyModuleKind = 'summary' | 'culture' | 'programs' | 'openings' | 'locations';

/* Bloques de las fichas de marca (DEC-060). Los de catálogo enlazan a su listado filtrado por empresa; el resto es un
   bloque sin catálogo todavía. Van aparte para no cambiar `CompanyModuleKind`, que usa el módulo editorial. */
export type CompanyBlockKind =
  | 'courses' | 'challenges' | 'miniprojects' | 'opportunities' | 'surveys'
  | 'ambassadors' | 'ecommerce' | 'services' | 'tools' | 'ecosystem' | 'scholarships';

export type CompanySectionKind = CompanyModuleKind | CompanyBlockKind;

export type CompanyModuleItemVM = { label: string; value?: string; icon?: string };

export type CompanyModuleVM = {
  kind: CompanyModuleKind;
  title: string;
  body?: string;
  items?: CompanyModuleItemVM[];
  /* Fuentes de lo que dice este módulo (BE-009: "fuentes por módulo si las hay"). */
  sourceIds?: string[];
  /* Sin dato: se muestra "Próximamente" y nunca lleva enlace (DEC-062). */
  pending?: boolean;
  /* Catálogo filtrado por la empresa (?company=<slug>). Lo pone el servicio, no el fixture. */
  href?: string;
};

/* Bloque de la ficha continua: un módulo genérico o un bloque de marca. */
export type CompanySectionVM = Omit<CompanyModuleVM, 'kind'> & { kind: CompanySectionKind };

/* Composición de la ficha de marca (DEC-061): una de siete, con su paleta, tipografía, altura y H1. */
export type CompanyLayout = 'full' | 'mark-right' | 'strip' | 'field-mark' | 'tilted-card' | 'plate' | 'color-block';

export type CompanyBrandVM = {
  layout: CompanyLayout;
  /* Colores de la marca. Van a variables CSS dentro de la ficha (excepción registrada en DEC-061). */
  palette: { base: string; cta: string; ctaText: string };
  font: 'brand' | 'arial';
  heroHeight: number;
  h1: { size: number; lineHeight: number; weight: number };
  /* CTA blanca (SILBON, L'Oréal): se pinta como secundaria sobre fondo oscuro, no con el color de marca. */
  ctaInverse?: boolean;
};

/* `url` solo si es real; nunca inventada. */
export type SourceVM = { id: string; label: string; url?: string; retrievedAt: string };

export type CompanyDetailVM = CompanyCardVM & {
  website?: string;
  /* Solo si el backend lo da (BE-025); nunca inventado. */
  followersCount?: number;
  isFollowing: boolean;
  /* En orden. Un módulo sin contenido no llega. Las fichas de marca lo llevan solo con su resumen (editorial solo ve módulos). */
  modules: CompanyModuleVM[];
  /* Solo las fichas de marca (DEC-060): todos los bloques en orden real, incluidos los `pending`. */
  sections?: CompanySectionVM[];
  /* Solo las fichas de marca (DEC-061). Sin él, la ficha usa la cabecera genérica. */
  brand?: CompanyBrandVM;
  /* Orden del menú local, cuando no es el orden real de los bloques (DEC-060). */
  localMenu?: CompanySectionKind[];
  sources: SourceVM[];
  lastReviewedAt: string;
  /* lastReviewedAt con más de 180 días (DEC-020). Lo calcula el servicio. */
  isStale: boolean;
};

/* Lo mínimo para citar una empresa desde otro dominio (quién publica una encuesta, por ejemplo). Solo publicadas. */
export type CompanyRefVM = Pick<CompanyCardVM, 'category' | 'id' | 'logo' | 'name' | 'slug'>;

export type CompanyCategoryVM = { slug: string; label: string };

export type CompanyFilter = {
  q?: string;
  /* Slug de categoría (`CompanyCategoryVM.slug`). */
  category?: string;
  page?: number;
  pageSize?: number;
};

export type CompanyPageVM = {
  items: CompanyCardVM[];
  total: number;
  page: number;
  pageCount: number;
};

/* Estado editorial. Solo existe en el fixture y en Admin (F): ningún VM público lo lleva. */
export type CompanyEditorialStatus = 'draft' | 'published';

/* Registro del fixture: todo lo que guarda una ficha, incluido lo que nunca sale en público. */
export type CompanyRecord = Omit<CompanyDetailVM, 'isFollowing' | 'isStale' | 'followersCount'> & {
  status: CompanyEditorialStatus;
};
