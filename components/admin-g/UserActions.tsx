'use client';

import { useState } from 'react';
import { Button, RadioGroup } from '@ds';
import { changeUserRoles, suspendUser } from '@/lib/actions/admin';
import type { AdminUserVM } from '@/lib/models/admin';
import { ActionDialog } from './ActionDialog';

/* Acciones sobre una cuenta (BE-063): suspender o reactivar, y cambiar roles. Ambas son simulaciones con Dialog (DEC-006).
   Nadie puede suspenderse ni quitarse el rol de admin a sí mismo (DEC-074): el botón sale desactivado y el servidor lo repite. */

const roleOptions = [
  { value: 'talent', label: 'Solo Talent', description: 'Ve su espacio y su perfil. No entra al backoffice.' },
  { value: 'talent+admin', label: 'Talent y Admin CLH', description: 'Además, el backoffice de Admin CLH.' },
];

export function UserActions({ user, isSelf }: { user: AdminUserVM; isSelf: boolean }) {
  const [dialog, setDialog] = useState<'status' | 'roles' | null>(null);
  const savedRole = user.roles.includes('admin') ? 'talent+admin' : 'talent';
  const [role, setRole] = useState(savedRole);
  const suspended = user.status === 'suspended';

  const confirmRoles = async () => {
    await changeUserRoles(user.id, role === 'talent+admin' ? ['talent', 'admin'] : ['talent']);
  };

  return (
    <section aria-labelledby="user-actions" className="flex flex-col gap-4">
      <h2 id="user-actions" className="text-h3 font-heading text-fg-heading">
        Acciones
      </h2>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" icon="user-cog" disabled={isSelf} onClick={() => setDialog('roles')}>
          Cambiar roles
        </Button>
        <Button variant="outline" icon={suspended ? 'user-check' : 'user-x'} disabled={isSelf} onClick={() => setDialog('status')}>
          {suspended ? 'Reactivar cuenta' : 'Suspender cuenta'}
        </Button>
      </div>
      {isSelf ? <p className="text-sm text-fg-muted">Esta es tu cuenta: no puedes suspenderla ni quitarte el rol de admin.</p> : null}

      <ActionDialog
        open={dialog === 'status'}
        title={suspended ? `Reactivar a ${user.displayName}` : `Suspender a ${user.displayName}`}
        description={
          suspended
            ? 'La cuenta vuelve a poder entrar y usar BeWay.'
            : 'La persona no podrá entrar a BeWay hasta que reactives la cuenta.'
        }
        confirmLabel={suspended ? 'Reactivar cuenta' : 'Suspender cuenta'}
        done={
          suspended
            ? `Simulación: la cuenta de ${user.displayName} sigue suspendida. En la demo, nada cambia.`
            : `Simulación: la cuenta de ${user.displayName} sigue activa. En la demo, nada cambia.`
        }
        onConfirm={() => suspendUser(user.id, !suspended)}
        onClose={() => setDialog(null)}
      />

      <ActionDialog
        open={dialog === 'roles'}
        title={`Cambiar roles de ${user.displayName}`}
        description="Los roles deciden qué espacios ve la cuenta. Admin CLH da acceso al backoffice."
        confirmLabel="Guardar roles"
        done={`Simulación: los roles de ${user.displayName} no cambian. En la demo, nada cambia.`}
        onConfirm={confirmRoles}
        onClose={() => {
          setDialog(null);
          setRole(savedRole);
        }}
      >
        <RadioGroup aria-label="Roles de la cuenta" name="user-role" options={roleOptions} value={role} onChange={setRole} />
      </ActionDialog>
    </section>
  );
}
