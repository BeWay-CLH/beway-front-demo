'use client';

import { useEffect } from 'react';
import { Toast } from '@ds';

/* Aviso de toda escritura simulada (DEC-006): nunca confirma un guardado real. Se oculta solo a los 7 s, como el de la
   ficha pública. Vive en components/ porque lo usan el backoffice y, al editarse, los demás flujos simulados. */
export function SimulationNotice({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 7000);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 flex justify-center md:inset-x-auto md:right-6 md:justify-end">
      <Toast tone="info" title="Simulación" message={message} onDismiss={onDismiss} />
    </div>
  );
}
