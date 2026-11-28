import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CompanyEditor } from '@/components/admin/company-editor/CompanyEditor';
import { saveCompanyProfile, sendCompanyProfile } from '@/lib/actions/company-portal';
import { requireCompanyId } from '@/lib/company-session';
import { getEditorCompany } from '@/lib/services/editorial';

export const metadata: Metadata = { title: 'Mi ficha · BeWay', robots: { index: false } };

/* Ficha de la empresa (BE-068): el mismo editor que Admin CLH con alcance empresa. Solo su ficha, por la sesión, nunca por URL. */
export default async function CompanyProfilePage() {
  const company = await getEditorCompany(await requireCompanyId());
  if (!company) notFound();
  return <CompanyEditor company={company} scope="company" onSave={saveCompanyProfile} onSend={sendCompanyProfile} />;
}
