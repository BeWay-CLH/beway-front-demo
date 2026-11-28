import { StatusBadge } from '@/components/StatusBadge';

/* BEWAY Score y ranking de ejemplo (ficha 22). No existe algoritmo ni dato: se copia la forma del anillo, las barras y
   la fila de ranking, sin ninguna cifra ni relleno de progreso. Todo el bloque lleva el rótulo "Ejemplo" y no tiene enlaces. */
const EXAMPLE_BARS = ['Perfil', 'Cursos', 'Encuestas', 'Retos'];

export function ScorePanel() {
  return (
    <section aria-labelledby="score-title" className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 id="score-title" className="text-h3 font-heading text-fg-heading">Mejora tu BEWAY Score</h2>
        <StatusBadge tone="neutral">Ejemplo</StatusBadge>
      </div>

      <div className="flex items-center gap-5">
        <svg viewBox="0 0 96 96" width={88} height={88} className="flex-none" aria-hidden="true" focusable="false">
          <circle cx="48" cy="48" r="40" fill="none" strokeWidth="8" className="stroke-line-subtle" />
          <text x="48" y="54" textAnchor="middle" className="fill-fg-muted font-heading text-lg">—</text>
        </svg>
        <p className="text-sm text-fg-muted">
          El BEWAY Score todavía no se calcula. Esto es solo la forma del bloque.
        </p>
      </div>

      <ul className="flex flex-col gap-3" aria-hidden="true">
        {EXAMPLE_BARS.map((label) => (
          <li key={label} className="flex flex-col gap-1.5">
            <span className="text-xs text-fg-muted">{label}</span>
            <span className="block h-1.5 rounded-tiny bg-surface-raised" />
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3 border-t border-line-subtle pt-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-h3 text-fg-heading">Tu ranking de talento</h3>
          <StatusBadge tone="neutral">Ejemplo</StatusBadge>
        </div>
        <div className="flex items-center gap-3 rounded-control border border-line-subtle p-3">
          <span className="flex size-9 flex-none items-center justify-center font-heading text-fg-muted" aria-hidden="true">—</span>
          <span className="text-sm text-fg-muted">Cuando el ranking exista, aquí verás tu posición entre el talento de BeWay.</span>
        </div>
      </div>
    </section>
  );
}
