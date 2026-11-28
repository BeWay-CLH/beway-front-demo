import type { ReactNode } from 'react';
import { Alert } from '@ds';

/* Cabecera común de las pantallas del Company Portal. `example` rotula datos de ejemplo (no hay API todavía). */
export function PortalPage({
  title,
  intro,
  action,
  example,
  children,
}: {
  title: string;
  intro: string;
  action?: ReactNode;
  example?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-4 py-8 md:px-6 md:py-10">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <h1 className="text-h2 font-heading text-fg-heading md:text-h1">{title}</h1>
          <p className="max-w-2xl text-fg-muted">{intro}</p>
        </div>
        {action}
      </header>
      {example ? (
        <Alert tone="info" title="Ejemplo">
          {example}
        </Alert>
      ) : null}
      {children}
    </div>
  );
}
