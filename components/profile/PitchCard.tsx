import { Button, Icon } from '@ds';

/* "Mi vídeo pitch." (ficha 24). No hay campo, almacenamiento ni endpoint para vídeo (PENDIENTES): la subida queda
   deshabilitada con "Próximamente" y no se finge ninguna. Cuando exista, aquí irá la miniatura o el reproductor. */
export function PitchCard() {
  return (
    <section
      aria-labelledby="pitch-title"
      className="flex flex-col gap-5 rounded-card border border-line-subtle bg-surface-card p-6 md:flex-row md:items-center md:justify-between"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-12 flex-none items-center justify-center rounded-control bg-surface-inverse-alt text-fg-on-inverse">
          <Icon name="video" size={24} />
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="pitch-title" className="font-heading text-h3 text-fg-heading">Mi vídeo pitch.</h2>
          <span className="text-sm text-fg-muted">Por completar</span>
          <p className="text-fg-body">Haz que te conozcan en un minuto.</p>
        </div>
      </div>
      <div className="flex flex-col items-start gap-2 md:items-end">
        <Button type="button" variant="outline" icon="upload" disabled>
          Subir vídeo
        </Button>
        <span className="text-xs text-fg-muted">Próximamente</span>
      </div>
    </section>
  );
}
