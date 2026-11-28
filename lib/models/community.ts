/* View Models de la comunidad de talento (BE-051..BE-053). Cuando exista la API, un adapter traduce sus DTO a estos tipos (ARCHITECTURE §4). */

/* Filtros de la lista (?q= y ?company=, BE-051). Solo deciden qué conversaciones se ven; no cambian ninguna. */
export type CommunityFilter = { q?: string; company?: string };

export type CommunityReplyVM = { id: string; author: string; body: string; createdAt: string };

/* Tema: el nombre de la empresa si la conversación es suya, o una categoría general (Empleo, Datos…). */
export type CommunityTopicVM = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  topic: string;
  company?: { slug: string; name: string };
  author: string;
  createdAt: string;
  replyCount: number;
};

export type CommunityThreadVM = CommunityTopicVM & { body: string; replies: CommunityReplyVM[] };

/* Registro del fixture. Las respuestas que escribe la persona en esta sesión no están aquí: viven en el navegador (DEC-066). */
export type CommunityTopicRecord = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  companyId?: string;
  author: string;
  createdAt: string;
  replies: CommunityReplyVM[];
};
