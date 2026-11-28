import { redirect } from 'next/navigation';
import { hasRole, requireSession } from '@/lib/session';

/* Empresa del representante con sesión. El layout de /company ya filtra; esto da el id a cada página (BE-003). */
export async function requireCompanyId(): Promise<string> {
  const session = await requireSession();
  if (!hasRole(session, 'company') || !session.companyId) redirect('/login');
  return session.companyId;
}
