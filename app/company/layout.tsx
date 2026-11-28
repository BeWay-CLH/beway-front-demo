import { NavButton } from '@/components/NavButton';
import { PageState } from '@/components/PageState';
import { AppShell } from '@/components/shells/AppShell';
import { AuthShell } from '@/components/shells/AuthShell';
import { hasRole, requireSession } from '@/lib/session';

/* Company Portal. Sin rol company (o sin empresa asignada) se muestra "sin acceso": ocultar un enlace nunca basta (ROUTES, reglas especiales).
   Cada página lee `session.companyId`: un representante solo ve lo de su empresa. */
export default async function CompanyLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  if (!hasRole(session, 'company') || !session.companyId) {
    return (
      <AuthShell space="company" session={session} quiet>
        <PageState
          kind="forbidden"
          action={
            <NavButton href="/talent/dashboard" variant="secondary" icon="arrow-left">
              Ir a mi espacio
            </NavButton>
          }
        />
      </AuthShell>
    );
  }

  return (
    <AppShell space="company" session={session}>
      {children}
    </AppShell>
  );
}
