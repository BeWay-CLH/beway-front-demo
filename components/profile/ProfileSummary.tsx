import { Alert, Avatar, Tag } from '@ds';
import { ProfileEntry } from '@/components/profile/ProfileEntry';
import { formatDate } from '@/lib/format';
import type { CredentialVM } from '@/lib/models/course';
import type { ProfileFormVM, ProfileVisibility } from '@/lib/models/profile';

/* Contenido de la ventana "Vista para empresas" (ficha 26). Lee los valores del formulario, con o sin guardar. Si el perfil
   es privado, las empresas no ven nada: la ventana solo lo dice, sin datos. No es `PublicProfileView` (sin `isOwner`), así
   que no muestra nada que solo ve su titular. Las certificaciones son las reales; no lleva evidencias de ejemplo. */
export function ProfileSummary({
  form,
  visibility,
  credentials,
}: {
  form: ProfileFormVM;
  visibility: ProfileVisibility;
  credentials: CredentialVM[];
}) {
  if (visibility === 'private') {
    return (
      <Alert tone="info" title="Ahora este perfil es privado">
        Las empresas no ven ningún dato hasta que lo hagas visible en Ajustes.
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center gap-4">
        <Avatar name={form.displayName} size={72} />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-heading text-h3 text-fg-heading">{form.displayName}</p>
          {form.headline ? <p className="text-fg-body">{form.headline}</p> : null}
          {form.location ? <p className="text-sm text-fg-muted">{form.location}</p> : null}
          {form.specialty ? <p className="text-sm text-fg-muted">{`Especialidad: ${form.specialty}`}</p> : null}
          {form.languages ? <p className="text-sm text-fg-muted">{`Idiomas: ${form.languages}`}</p> : null}
        </div>
      </header>

      {form.about ? (
        <section className="flex flex-col gap-2 border-t border-line-subtle pt-5">
          <h3 className="font-heading text-fg-heading">Sobre ti</h3>
          <p className="max-w-[68ch] text-fg-body">{form.about}</p>
        </section>
      ) : null}

      {form.education.length > 0 ? (
        <section className="flex flex-col gap-2 border-t border-line-subtle pt-5">
          <h3 className="font-heading text-fg-heading">Formación</h3>
          <ul className="flex flex-col">{form.education.map((e) => <ProfileEntry key={e.id} item={e} />)}</ul>
        </section>
      ) : null}

      {form.experience.length > 0 ? (
        <section className="flex flex-col gap-2 border-t border-line-subtle pt-5">
          <h3 className="font-heading text-fg-heading">Experiencia</h3>
          <ul className="flex flex-col">{form.experience.map((e) => <ProfileEntry key={e.id} item={e} />)}</ul>
        </section>
      ) : null}

      {credentials.length > 0 ? (
        <section className="flex flex-col gap-2 border-t border-line-subtle pt-5">
          <h3 className="font-heading text-fg-heading">Certificaciones</h3>
          <ul className="flex flex-col">
            {credentials.map((c) => (
              <li key={c.id} className="flex flex-col gap-1 border-t border-line-subtle py-4 first:border-t-0 first:pt-0">
                <span className="font-semibold text-fg-heading">{c.title}</span>
                <span className="text-sm text-fg-muted">{`Emitida por ${c.issuer}, el ${formatDate(c.issuedAt)}`}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {form.skills.length > 0 ? (
        <section className="flex flex-col gap-3 border-t border-line-subtle pt-5">
          <h3 className="font-heading text-fg-heading">Habilidades</h3>
          <p className="text-sm text-fg-muted">Declaradas por la persona, sin verificar.</p>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((s) => <Tag key={s}>{s}</Tag>)}
          </div>
        </section>
      ) : null}

      {form.interests.length > 0 ? (
        <section className="flex flex-col gap-3 border-t border-line-subtle pt-5">
          <h3 className="font-heading text-fg-heading">Intereses</h3>
          <div className="flex flex-wrap gap-2">
            {form.interests.map((i) => <Tag key={i}>{i}</Tag>)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
