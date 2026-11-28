'use client';

import Link from 'next/link';
import { EmptyState, type TableColumn } from '@ds';
import { formatDate } from '@/lib/format';
import type { AdminUserStatus, AdminUserVM, ListVM } from '@/lib/models/admin';
import { AdminFilterBar, tabsOf } from './AdminFilterBar';
import { RecordTable } from './RecordTable';
import { RoleBadges, StatusBadgeView, userView } from './labels';

/* Listado de usuarios (BE-063): búsqueda y estado en la URL. Fila o nombre → detalle por id. */
const labels = { all: 'Todas', active: 'Activas', suspended: 'Suspendidas' };

export function UsersList({
  items,
  counts,
  q,
  status,
}: {
  items: AdminUserVM[];
  counts: ListVM<AdminUserVM, AdminUserStatus>['counts'];
  q: string;
  status: string;
}) {
  const name = (u: AdminUserVM) => (
    <Link href={`/admin/users/${u.id}`} className="font-semibold text-fg-heading underline-offset-4 hover:underline">
      {u.displayName}
    </Link>
  );

  const columns: TableColumn<AdminUserVM>[] = [
    {
      key: 'name',
      header: 'Persona',
      render: (u) => (
        <span className="flex flex-col gap-0.5">
          {name(u)}
          <span className="text-sm text-fg-muted">@{u.username}</span>
        </span>
      ),
    },
    { key: 'roles', header: 'Roles', render: (u) => <RoleBadges roles={u.roles} /> },
    { key: 'status', header: 'Estado', width: '11rem', render: (u) => <StatusBadgeView view={userView[u.status]} /> },
    { key: 'lastActive', header: 'Última actividad', width: '10rem', render: (u) => formatDate(u.lastActiveAt) },
  ];

  return (
    <AdminFilterBar label="Estado de la cuenta" tabs={tabsOf(labels, counts)} status={status} q={q} search="Busca por nombre o usuario">
      <RecordTable
        columns={columns}
        rows={items}
        empty={
          <EmptyState icon="search-x" title="No hay personas con este filtro" description="Cambia la búsqueda o mira todas las cuentas." />
        }
        card={(u) => (
          <div className="flex flex-col gap-3">
            <StatusBadgeView view={userView[u.status]} />
            <div className="flex flex-col gap-1">
              {name(u)}
              <span className="text-sm text-fg-muted">@{u.username}</span>
            </div>
            <RoleBadges roles={u.roles} />
            <p className="text-sm text-fg-muted">Última actividad: {formatDate(u.lastActiveAt)}</p>
          </div>
        )}
      />
    </AdminFilterBar>
  );
}
