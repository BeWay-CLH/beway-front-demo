'use client';

import { Button, IconButton, Input } from '@ds';

/* Lista de textos editable (temas, resultados, requisitos). Cada campo se nombra con `label` para su aria-label; el grupo lo
   lleva el texto visible de arriba. Sin reordenar: la lista se lee en el orden en que se escribe. */
export function StringListField({
  title,
  item,
  items,
  addLabel,
  emptyText,
  onChange,
}: {
  /* Título visible del grupo, en plural. */
  title: string;
  /* Nombre de un elemento, en singular, para las etiquetas. */
  item: string;
  items: string[];
  addLabel: string;
  emptyText: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold text-fg-heading">{title}</span>
      {items.length === 0 ? <p className="text-sm text-fg-muted">{emptyText}</p> : null}
      <ol className="flex flex-col gap-3">
        {items.map((value, i) => (
          <li key={i} className="flex items-center gap-3">
            <Input
              aria-label={`${item} ${i + 1}`}
              className="min-w-0 flex-1"
              value={value}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <IconButton label={`Quitar ${item.toLowerCase()} ${i + 1}`} icon="x" variant="outline" onClick={() => onChange(items.filter((_, j) => j !== i))} />
          </li>
        ))}
      </ol>
      <Button type="button" variant="outline" icon="plus" className="self-start" onClick={() => onChange([...items, ''])}>
        {addLabel}
      </Button>
    </div>
  );
}
