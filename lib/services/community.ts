import { communityRecords } from '@/data/fixtures/community';
import type { CommunityFilter, CommunityThreadVM, CommunityTopicRecord, CommunityTopicVM } from '@/lib/models/community';
import { getCompanyRefs } from './companies';

/* Única puerta a la comunidad. Hoy lee fixtures; con la API cambia el cuerpo, no la firma (ARCHITECTURE §4).
   Una conversación de una empresa que no está publicada es como si no existiera (igual que las encuestas). */

/* Minúsculas y sin tildes, para que "energia" encuentre "Energía". */
const fold = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

type Refs = Awaited<ReturnType<typeof getCompanyRefs>>;

function toTopic(r: CommunityTopicRecord, refs: Refs): CommunityTopicVM | null {
  const company = r.companyId ? refs[r.companyId] : undefined;
  if (r.companyId && !company) return null;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    topic: company?.name ?? r.category,
    company: company ? { slug: company.slug, name: company.name } : undefined,
    author: r.author,
    createdAt: r.createdAt,
    replyCount: r.replies.length,
  };
}

/* Conversaciones, de la más reciente a la más antigua (BE-051). El filtro solo decide cuáles se ven. */
export async function getCommunityTopics(filter: CommunityFilter = {}): Promise<CommunityTopicVM[]> {
  const refs = await getCompanyRefs();
  return communityRecords
    .flatMap((r) => {
      const topic = toTopic(r, refs);
      return topic ? [topic] : [];
    })
    .filter(
      (t) =>
        (!filter.company || t.company?.slug === filter.company) &&
        (!filter.q || fold(`${t.title} ${t.excerpt} ${t.topic} ${t.author}`).includes(fold(filter.q))),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* Hilo de una conversación (BE-052). `null` = no existe → notFound(). */
export async function getCommunityThread(slug: string): Promise<CommunityThreadVM | null> {
  const r = communityRecords.find((c) => c.slug === slug);
  if (!r) return null;
  const topic = toTopic(r, await getCompanyRefs());
  if (!topic) return null;
  return { ...topic, body: r.body, replies: r.replies };
}
