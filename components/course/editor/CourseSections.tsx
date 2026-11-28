'use client';

import { Button, Field, IconButton, Input, RadioGroup, Select, Switch, Textarea } from '@ds';
import { formatLabel, levelLabel } from '@/components/course/course-labels';
import type { CourseFormat, CourseLevel } from '@/lib/models/course';
import type { CourseAdminDetailVM, CourseAdminError, CoursePublisherVM } from '@/lib/models/course-admin';
import { StringListField } from './StringListField';

/* Apartados del editor de curso (F-06): datos, descripción y resultados, temario, requisitos, credencial e inscripción. `owns`
   dice qué errores (por `key`) pertenecen a cada apartado, para marcarlo en el rail. */

export const COURSE_SECTIONS: { label: string; owns: (key: string) => boolean }[] = [
  { label: 'Datos', owns: (k) => ['title', 'summary', 'company', 'duration'].includes(k) },
  { label: 'Descripción y resultados', owns: (k) => k === 'outcomes' },
  { label: 'Temario', owns: (k) => k === 'syllabus' || k.startsWith('syllabus-') },
  { label: 'Requisitos', owns: (k) => k === 'requirements' },
  { label: 'Credencial', owns: () => false },
  { label: 'Inscripción', owns: (k) => k === 'enrollment' },
];

/* Quién imparte: Admin elige empresa; un representante (G) queda fijado a la suya (DEC-016 por analogía con encuestas). */
export type CourseScope = { kind: 'admin'; companies: CoursePublisherVM[] } | { kind: 'company'; company: CoursePublisherVM };

const FORMATS = Object.keys(formatLabel) as CourseFormat[];
const LEVELS = Object.keys(levelLabel) as CourseLevel[];

const Note = ({ text }: { text?: string }) =>
  text ? (
    <p role="alert" className="text-sm text-status-danger-text">
      {text}
    </p>
  ) : null;

export function CourseSection({
  index,
  course,
  scope,
  errors,
  onPatch,
}: {
  index: number;
  course: CourseAdminDetailVM;
  scope: CourseScope;
  errors: CourseAdminError[];
  onPatch: (patch: Partial<CourseAdminDetailVM>) => void;
}) {
  const has = (key: string) => errors.some((e) => e.key === key);
  const message = (key: string) => errors.find((e) => e.key === key)?.message;

  if (index === 0) {
    return (
      <div className="flex flex-col gap-5">
        <Field label="Título" htmlFor="cr-title" required error={message('title')}>
          <Input id="cr-title" value={course.title} invalid={has('title')} onChange={(e) => onPatch({ title: e.target.value })} />
        </Field>
        <Field label="Resumen" htmlFor="cr-summary" required error={message('summary')}>
          <Textarea id="cr-summary" rows={3} value={course.summary} invalid={has('summary')} onChange={(e) => onPatch({ summary: e.target.value })} />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          {scope.kind === 'admin' ? (
            <Field label="Empresa que lo imparte" htmlFor="cr-company" required error={message('company')}>
              <Select
                id="cr-company"
                value={course.companySlug ?? ''}
                invalid={has('company')}
                options={[{ value: '', label: 'Elige una empresa' }, ...scope.companies.map((c) => ({ value: c.slug, label: c.name }))]}
                onChange={(e) => onPatch({ companySlug: e.target.value || null })}
              />
            </Field>
          ) : (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-fg-heading">Empresa que lo imparte</span>
              <p className="text-fg-body">{scope.company.name}</p>
            </div>
          )}
          <Field label="Formato" htmlFor="cr-format">
            <Select
              id="cr-format"
              value={course.format}
              options={FORMATS.map((f) => ({ value: f, label: formatLabel[f] }))}
              onChange={(e) => onPatch({ format: FORMATS.find((f) => f === e.target.value) ?? course.format })}
            />
          </Field>
          <Field label="Duración" htmlFor="cr-duration" required hint="Texto libre, por ejemplo «8 semanas»." error={message('duration')}>
            <Input
              id="cr-duration"
              value={course.durationLabel}
              invalid={has('duration')}
              onChange={(e) => onPatch({ durationLabel: e.target.value })}
            />
          </Field>
          <Field label="Nivel" htmlFor="cr-level">
            <Select
              id="cr-level"
              value={course.level ?? ''}
              options={[{ value: '', label: 'Sin nivel' }, ...LEVELS.map((l) => ({ value: l, label: levelLabel[l] }))]}
              onChange={(e) => onPatch({ level: LEVELS.find((l) => l === e.target.value) })}
            />
          </Field>
          <Field label="Empieza el" htmlFor="cr-starts" hint="Opcional.">
            <Input id="cr-starts" type="date" value={course.startsAt ?? ''} onChange={(e) => onPatch({ startsAt: e.target.value || undefined })} />
          </Field>
        </div>
        <StringListField
          title="Temas"
          item="Tema"
          items={course.topics}
          addLabel="Añadir tema"
          emptyText="Sin temas todavía."
          onChange={(topics) => onPatch({ topics })}
        />
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="flex flex-col gap-6">
        <Field label="Descripción" htmlFor="cr-description" hint="Lo que se hace en el curso, con sus palabras.">
          <Textarea id="cr-description" rows={5} value={course.description} onChange={(e) => onPatch({ description: e.target.value })} />
        </Field>
        <StringListField
          title="Resultados"
          item="Resultado"
          items={course.outcomes}
          addLabel="Añadir resultado"
          emptyText="Todavía no hay resultados."
          onChange={(outcomes) => onPatch({ outcomes })}
        />
        <Note text={message('outcomes')} />
      </div>
    );
  }

  if (index === 2) {
    const setSyllabus = (i: number, next: CourseAdminDetailVM['syllabus'][number]) =>
      onPatch({ syllabus: course.syllabus.map((s, j) => (j === i ? next : s)) });
    return (
      <div className="flex flex-col gap-5">
        <Note text={message('syllabus')} />
        <ol className="flex flex-col gap-4">
          {course.syllabus.map((item, i) => (
            <li
              key={i}
              className="grid gap-3 border-t border-line-subtle pt-4 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-start"
            >
              <Field label={`Apartado ${i + 1}`} htmlFor={`cr-syl-${i}`} error={message(`syllabus-${i}`)}>
                <Input
                  id={`cr-syl-${i}`}
                  value={item.title}
                  invalid={has(`syllabus-${i}`)}
                  onChange={(e) => setSyllabus(i, { ...item, title: e.target.value })}
                />
              </Field>
              <Field label="Duración" htmlFor={`cr-syl-${i}-d`}>
                <Input
                  id={`cr-syl-${i}-d`}
                  value={item.durationLabel ?? ''}
                  onChange={(e) => setSyllabus(i, { ...item, durationLabel: e.target.value || undefined })}
                />
              </Field>
              <div className="md:pt-7">
                <IconButton
                  label={`Quitar apartado ${i + 1}`}
                  icon="x"
                  variant="outline"
                  onClick={() => onPatch({ syllabus: course.syllabus.filter((_, j) => j !== i) })}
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
          onClick={() => onPatch({ syllabus: [...course.syllabus, { title: '' }] })}
        >
          Añadir apartado
        </Button>
      </div>
    );
  }

  if (index === 3) {
    return (
      <div className="flex flex-col gap-5">
        <StringListField
          title="Requisitos"
          item="Requisito"
          items={course.requirements}
          addLabel="Añadir requisito"
          emptyText="Sin requisitos: cualquiera puede empezar."
          onChange={(requirements) => onPatch({ requirements })}
        />
        <Note text={message('requirements')} />
      </div>
    );
  }

  if (index === 4) {
    return (
      <div className="flex flex-col gap-4">
        <Switch label="Otorga credencial" checked={course.grantsCredential} onChange={(grantsCredential) => onPatch({ grantsCredential })} />
        <p className="text-sm text-fg-muted">
          El curso solo indica que otorga credencial. La emite el emisor cuando la persona completa el curso; desde aquí no se emite ninguna.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold text-fg-heading">Cómo se inscribe la persona</legend>
        <RadioGroup
          direction="column"
          name="cr-enroll"
          value={course.enrollment.kind}
          options={[
            { value: 'interest-only', label: 'Me interesa', description: 'Sin enlace: la persona marca su interés.' },
            { value: 'external', label: 'Enlace externo', description: 'La inscripción se hace en otra web.' },
          ]}
          onChange={(kind) =>
            onPatch({
              enrollment:
                kind === 'external'
                  ? { kind: 'external', url: course.enrollment.kind === 'external' ? course.enrollment.url : '' }
                  : { kind: 'interest-only' },
            })
          }
        />
      </fieldset>
      {course.enrollment.kind === 'external' ? (
        <Field label="Enlace de inscripción" htmlFor="cr-url" hint="Debe empezar por https://." error={message('enrollment')}>
          <Input
            id="cr-url"
            type="url"
            value={course.enrollment.url}
            invalid={has('enrollment')}
            onChange={(e) => onPatch({ enrollment: { kind: 'external', url: e.target.value } })}
          />
        </Field>
      ) : null}
    </div>
  );
}
