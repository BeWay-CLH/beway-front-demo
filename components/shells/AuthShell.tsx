import type { ReactNode } from 'react';
import type { Session } from '@/lib/models/session';
import type { Space } from '@/lib/routes';
import { Logo } from '@ds';
import { AppHeader } from './AppHeader';

/* Acceso, registro, recuperación y estados sin acceso: la misma cabecera, sin navegación ni pie. */
export function AuthShell({
  space = 'public',
  session = null,
  quiet = false,
  children,
}: {
  space?: Space;
  session?: Session | null;
  quiet?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader space={space} homeHref="/" homeLabel="BeWay, ir al inicio" session={session} quiet={quiet} />
      <main className="flex-1">{children}</main>
    </div>
  );
}

/* Tarjeta de dos mitades de acceso y registro (fichas 34 y 35): panel navy con el mensaje a la izquierda y
   el formulario a la derecha. En móvil se apilan; el panel navy va primero y no ocupa más de lo necesario. */
export function AuthCard({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="px-4 py-10 md:px-6 md:py-12">
      <div className="mx-auto grid w-full max-w-250 overflow-hidden rounded-card border border-line-subtle bg-surface-card shadow-card md:grid-cols-2">
        <aside className="flex flex-col justify-between gap-10 bg-surface-inverse p-6 text-fg-on-inverse md:min-h-125 md:p-12">
          {aside}
          <Logo variant="negative" height={32} alt="BeWay" />
        </aside>
        <div className="flex min-w-0 flex-col gap-8 p-6 md:p-11">{children}</div>
      </div>
    </div>
  );
}
