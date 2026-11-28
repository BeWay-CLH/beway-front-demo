/* Navegación de cada espacio. Fuente única para menús: un ítem `planned` existe en el mapa
   (docs/frontend/ROUTES.md) pero no se muestra hasta que su pantalla esté construida. */

export type RouteStatus = 'live' | 'planned';

/* Dónde va el ítem en la cabecera de dos filas (guía de correcciones, ficha 01):
   'start' = fila de navegación a la izquierda, 'end' = a la derecha, 'none' = fuera de la cabecera
   (se llega desde otra pantalla). Por defecto, 'start'. */
export type NavSide = 'start' | 'end' | 'none';

/* Espacios que se pueden recorrer desde la barra de demostración. Auth cuenta como Público. */
export type Space = 'public' | 'talent' | 'admin' | 'company';

export const spaces: { id: Space; label: string; href: string }[] = [
  { id: 'public', label: 'Público', href: '/' },
  { id: 'talent', label: 'Talent', href: '/talent/dashboard' },
  { id: 'company', label: 'Empresa', href: '/company/dashboard' },
  { id: 'admin', label: 'Admin CLH', href: '/admin/dashboard' },
];

export type NavItem = {
  label: string;
  href: string;
  icon: string;
  status: RouteStatus;
  side?: NavSide;
  /* Otras rutas que también marcan este ítem como actual. `:me` es el nombre de usuario de la sesión. */
  alsoActive?: string[];
};

/* Visitante: las seis áreas de exploración de la guía (ficha 02). Los enlaces de talento piden sesión. */
export const publicNav: NavItem[] = [
  { label: 'Empresas', href: '/companies', icon: 'building-2', status: 'live' },
  { label: 'Certificaciones', href: '/talent/courses', icon: 'graduation-cap', status: 'live' },
  { label: 'Challenges', href: '/talent/challenges', icon: 'trophy', status: 'live' },
  { label: 'Miniproyectos', href: '/talent/miniprojects', icon: 'folder-kanban', status: 'live' },
  { label: 'Encuestas', href: '/talent/surveys', icon: 'clipboard-list', status: 'live' },
  { label: 'Oportunidades', href: '/talent/opportunities', icon: 'briefcase', status: 'live' },
];

export const talentHome = '/talent/dashboard';

/* "Inicio" de quien mira: el de su espacio si hay sesión, la portada si no. */
export const homeFor = (signedIn: boolean) => (signedIn ? talentHome : '/');

/* Orden de la guía: Empresas, Certificaciones, Challenges, Miniproyectos, Encuestas, Oportunidades
   a la izquierda; Mi panel y Mi perfil a la derecha. Etiquetas en español; rutas en inglés (DEC-002, D6).
   Credenciales no es un enlace de cabecera: se llega desde Mi perfil (ficha 25). */
export const talentNav: NavItem[] = [
  { label: 'Empresas', href: '/companies', icon: 'building-2', status: 'live' },
  { label: 'Certificaciones', href: '/talent/courses', icon: 'graduation-cap', status: 'live' },
  { label: 'Challenges', href: '/talent/challenges', icon: 'trophy', status: 'live' },
  { label: 'Miniproyectos', href: '/talent/miniprojects', icon: 'folder-kanban', status: 'live' },
  { label: 'Encuestas', href: '/talent/surveys', icon: 'clipboard-list', status: 'live' },
  { label: 'Oportunidades', href: '/talent/opportunities', icon: 'briefcase', status: 'live' },
  { label: 'Comunidad', href: '/talent/community', icon: 'messages-square', status: 'live' },
  { label: 'Mi panel', href: talentHome, icon: 'layout-dashboard', status: 'live', side: 'end' },
  { label: 'Mi perfil', href: '/talent/profile', icon: 'user-round', status: 'live', side: 'end', alsoActive: ['/u/:me'] },
  { label: 'Credenciales', href: '/talent/credentials', icon: 'award', status: 'live', side: 'none' },
  /* Mensajes no es un enlace de cabecera: se llega desde el menú personal (Mi espacio). */
  { label: 'Mensajes', href: '/talent/messages', icon: 'mail', status: 'live', side: 'none' },
];

export const adminNav: NavItem[] = [
  { label: 'Inicio', href: '/admin/dashboard', icon: 'layout-dashboard', status: 'live' },
  { label: 'Empresas', href: '/admin/companies', icon: 'building-2', status: 'live' },
  { label: 'Revisiones', href: '/admin/reviews', icon: 'clipboard-check', status: 'live' },
  { label: 'Encuestas', href: '/admin/surveys', icon: 'clipboard-list', status: 'live' },
  { label: 'Cursos', href: '/admin/courses', icon: 'graduation-cap', status: 'live' },
  { label: 'Usuarios', href: '/admin/users', icon: 'users', status: 'live' },
  { label: 'Challenges', href: '/admin/challenges', icon: 'trophy', status: 'live' },
  { label: 'Oportunidades', href: '/admin/opportunities', icon: 'briefcase', status: 'live' },
  { label: 'Comunidad', href: '/admin/community', icon: 'message-square', status: 'live', side: 'end' },
  { label: 'Claiming', href: '/admin/claims', icon: 'badge-check', status: 'live', side: 'end' },
  { label: 'Reportes', href: '/admin/reports', icon: 'flag', status: 'live', side: 'end' },
];

/* Company Portal (bloque G). Representante de empresa: solo ve lo de su empresa. */
export const companyNav: NavItem[] = [
  { label: 'Inicio', href: '/company/dashboard', icon: 'layout-dashboard', status: 'live' },
  { label: 'Mi ficha', href: '/company/profile', icon: 'building-2', status: 'live' },
  { label: 'Encuestas', href: '/company/surveys', icon: 'clipboard-list', status: 'live' },
  { label: 'Cursos', href: '/company/courses', icon: 'graduation-cap', status: 'live' },
  { label: 'Challenges', href: '/company/challenges', icon: 'trophy', status: 'live' },
  { label: 'Oportunidades', href: '/company/opportunities', icon: 'briefcase', status: 'live' },
  { label: 'Talento', href: '/company/talent', icon: 'users', status: 'live' },
  { label: 'Embajadores', href: '/company/ambassadors', icon: 'handshake', status: 'live' },
  { label: 'Analítica', href: '/company/analytics', icon: 'chart-no-axes-column', status: 'live', side: 'end' },
];

export const liveOnly = (items: NavItem[]) => items.filter((i) => i.status === 'live');

/* Ítems que aparecen en la cabecera (no 'none'), en su orden. */
export const headerItems = (items: NavItem[]) => items.filter((i) => (i.side ?? 'start') !== 'none');
