import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CompanyEditor } from '@/components/admin/company-editor/CompanyEditor';
import { saveDraft, sendToReview } from '@/lib/actions/editorial';
import { getEditorCompany } from '@/lib/services/editorial';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const company = await getEditorCompany(id);
  return {
    title: company ? `Editar ${company.name} · BeWay` : 'Ficha no encontrada · BeWay',
    robots: { index: false },
  };
}

/* Editor de ficha (F-03). Se busca por id (DEC-011); un id que no existe da 404 dentro del backoffice.
   Las acciones se pasan al editor como props: el Company Portal pasará las suyas. */
export default async function CompanyEditPage({ params }: Props) {
  const { id } = await params;
  const company = await getEditorCompany(id);
  if (!company) notFound();
  return <CompanyEditor company={company} scope="admin" onSave={saveDraft} onSend={sendToReview} />;
}
