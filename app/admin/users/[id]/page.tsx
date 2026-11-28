import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Alert, Breadcrumbs, Card } from '@ds';
import { UserActions } from '@/components/admin-g/UserActions';
import { RoleBadges, StatusBadgeView, userView } from '@/components/admin-g/labels';
import { formatDate } from '@/lib/format';
import { getAdminUser } from '@/lib/services/admin';
import { requireSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Usuario · BeWay', robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

/* Detalle de una cuenta (BE-063). Solo lo que el backoffice necesita: sin correo, teléfono ni datos de contacto.
   Un id que no existe da 404 dentro del backoffice. */
export default async function UserDetailPage({ params }: Props) {
  const { id } = await params;
  const [user, session] = await Promise.all([getAdminUser(id), requireSession()]);
  if (!user) notFound();

  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-6 md:px-6 md:py-8">
      <Breadcrumbs
        aria-label="Ruta de navegación"
        items={[
          { label: 'Panel', href: '/admin/dashboard' },
          { label: 'Usuarios', href: '/admin/users' },
          { label: user.displayName },
        ]}
      />

      <header className="flex flex-col gap-3">
        <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{user.displayName}</h1>
        <p className="text-fg-muted">@{user.username}</p>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadgeView view={userView[user.status]} />
          <RoleBadges roles={user.roles} />
        </div>
      </header>

      <Card elevation="none" padding="var(--space-6)">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-fg-muted">Titular del perfil</dt>
            <dd className="text-fg-body">{user.headline}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-fg-muted">Cuenta creada</dt>
            <dd className="text-fg-body">{formatDate(user.createdAt)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-fg-muted">Última actividad</dt>
            <dd className="text-fg-body">{formatDate(user.lastActiveAt)}</dd>
          </div>
        </dl>
      </Card>

      <Alert tone="info" title="Sin datos de contacto">
        Esta vista no muestra correo ni teléfono, ni siquiera a Admin CLH.
      </Alert>

      <UserActions user={user} isSelf={session.userId === user.id} />
    </div>
  );
}
