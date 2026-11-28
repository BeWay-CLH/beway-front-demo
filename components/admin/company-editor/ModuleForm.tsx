'use client';

import { Button, Field, IconButton, Input, Textarea } from '@ds';
import type { CompanyModuleItemVM, CompanyModuleVM } from '@/lib/models/company';
import type { ModuleError } from '@/lib/models/editorial';

/* Formulario de un módulo del editor (F-03). Resumen y Cultura tienen texto; todos tienen elementos. Lo que el editor no
   toca (iconos, fuentes) se conserva tal cual al guardar. Los errores llegan de `moduleErrors`, la misma regla que usa
   la acción en servidor. */
export function ModuleForm({
  module,
  errors,
  onChange,
}: {
  module: CompanyModuleVM;
  errors: ModuleError[];
  onChange: (next: CompanyModuleVM) => void;
}) {
  const hasBody = module.kind === 'summary' || module.kind === 'culture';
  const bodyError = errors.find((e) => e.index === undefined)?.message;
  const items = module.items ?? [];
  const itemError = (i: number) => errors.find((e) => e.index === i)?.message;
  const id = (name: string, i?: number) => `${module.kind}-${name}${i === undefined ? '' : `-${i}`}`;

  const setItem = (i: number, patch: Partial<CompanyModuleItemVM>) =>
    onChange({ ...module, items: items.map((item, j) => (j === i ? { ...item, ...patch } : item)) });

  return (
    <div className="flex flex-col gap-8">
      {hasBody ? (
        <Field label="Texto" htmlFor={id('body')} error={bodyError} required={module.kind === 'summary'}>
          <Textarea
            id={id('body')}
            rows={5}
            value={module.body ?? ''}
            invalid={Boolean(bodyError)}
            onChange={(e) => onChange({ ...module, body: e.target.value })}
          />
        </Field>
      ) : null}

      <div className="flex flex-col gap-4">
        <p className="font-semibold text-fg-heading">Elementos</p>
        {items.length === 0 ? (
          <p className="text-fg-muted">Este módulo no tiene elementos. Añade uno para que aparezca en la ficha.</p>
        ) : null}
        <ol className="flex flex-col gap-4">
          {items.map((item, i) => (
            <li
              key={i}
              className="grid gap-3 border-t border-line-subtle pt-4 first:border-t-0 first:pt-0 md:grid-cols-[1fr_1fr_auto] md:items-start"
            >
              <Field label="Nombre" htmlFor={id('label', i)} error={itemError(i)}>
                <Input
                  id={id('label', i)}
                  value={item.label}
                  invalid={Boolean(itemError(i))}
                  onChange={(e) => setItem(i, { label: e.target.value })}
                />
              </Field>
              <Field label="Detalle" htmlFor={id('value', i)}>
                <Input id={id('value', i)} value={item.value ?? ''} onChange={(e) => setItem(i, { value: e.target.value })} />
              </Field>
              <div className="md:pt-7">
                <IconButton
                  label={`Quitar ${item.label.trim() || `elemento ${i + 1}`}`}
                  icon="x"
                  variant="outline"
                  onClick={() => onChange({ ...module, items: items.filter((_, j) => j !== i) })}
                />
              </div>
            </li>
          ))}
        </ol>
        <Button
          type="button"
          variant="outline"
          icon="plus"
          className="self-start"
          onClick={() => onChange({ ...module, items: [...items, { label: '', value: '' }] })}
        >
          Añadir elemento
        </Button>
      </div>
    </div>
  );
}
