/* Barra de progreso de un curso o de la evaluación (fichas 12, 14 y 15). Teal para el avance, nunca navy. El porcentaje
   va escrito para no depender solo del color. */
export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3 text-xs text-fg-muted">
        <span>{label}</span>
        <span className="tabular-nums">{`${percent} %`}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-tiny bg-surface-raised"
      >
        <div className="h-full bg-accent-teal" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
