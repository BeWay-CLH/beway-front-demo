import type { Metadata } from 'next';
import Link from 'next/link';
import { Button, Field, Input } from '@ds';
import { AuthCard } from '@/components/shells/AuthShell';
import { signInAs } from '@/lib/auth-actions';
import { safeNext } from '@/lib/navigation';

export const metadata: Metadata = { title: 'Iniciar sesión · BeWay' };

/* Acceso de la demo (ficha 34). Los campos de correo y contraseña no tienen "name": no viajan en el formulario,
   así que la demo no recibe ni guarda nada de lo que se escribe. Las cuentas de demostración entran sin credenciales. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const to = safeNext(next);

  return (
    <AuthCard
      aside={
        <>
          <p className="max-w-[18ch] font-heading text-h2 text-fg-on-inverse">Conecta tu potencial con lo que viene.</p>
          <p className="max-w-[40ch] text-fg-on-inverse-muted">
            Tu perfil, tus certificaciones y las oportunidades de las empresas que te interesan, en un solo sitio.
          </p>
        </>
      }
    >
      <header className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-eyebrow text-fg-muted">Bienvenido</p>
        <h1 className="text-h2 font-heading text-fg-heading">Qué bueno verte por aquí.</h1>
        <p className="text-fg-muted">En la demo, cualquier correo y contraseña entran como Lucía Martín.</p>
      </header>

      <form action={signInAs} className="flex flex-col gap-5">
        <input type="hidden" name="account" value="lucia" />
        <input type="hidden" name="next" value={to} />
        <Field label="Correo" htmlFor="login-email">
          <Input id="login-email" type="email" autoComplete="email" placeholder="nombre@ejemplo.com" />
        </Field>
        <Field label="Contraseña" htmlFor="login-password">
          <Input id="login-password" type="password" autoComplete="current-password" />
        </Field>
        <div className="flex flex-col gap-3">
          <Button type="submit" size="lg" fullWidth>
            Iniciar sesión
          </Button>
          <Link href="/forgot-password" className="self-start text-sm font-semibold text-fg-accent underline-offset-4 hover:underline">
            ¿Has olvidado tu contraseña?
          </Link>
        </div>
      </form>

      <section aria-labelledby="demo-accounts" className="flex flex-col gap-4 border-t border-line-subtle pt-6">
        <h2 id="demo-accounts" className="text-h3 font-heading text-fg-heading">
          Cuentas de demostración
        </h2>
        <p className="text-sm text-fg-muted">
          Solo para la demo: entran sin contraseña. Lucía tiene el espacio Talent y Admin CLH. Marcos solo tiene Talent, y su
          perfil es privado. Elena representa a Datalia y solo tiene el espacio Empresa.
        </p>
        <div className="flex flex-col gap-3">
          <form action={signInAs}>
            <input type="hidden" name="account" value="lucia" />
            <input type="hidden" name="next" value={to} />
            <Button type="submit" variant="secondary" fullWidth>
              Entrar como Lucía Martín
            </Button>
          </form>
          <form action={signInAs}>
            <input type="hidden" name="account" value="marcos" />
            <input type="hidden" name="next" value={to} />
            <Button type="submit" variant="secondary" fullWidth>
              Entrar como Marcos Gil
            </Button>
          </form>
          <form action={signInAs}>
            <input type="hidden" name="account" value="elena" />
            <input type="hidden" name="next" value={to.startsWith('/company') ? to : '/company/dashboard'} />
            <Button type="submit" variant="secondary" fullWidth>
              Entrar como Elena Ruiz (Datalia)
            </Button>
          </form>
        </div>
      </section>

      <p className="text-sm text-fg-muted">
        ¿No tienes cuenta?{' '}
        <Link href="/signup" className="font-semibold text-fg-accent underline-offset-4 hover:underline">
          Crear cuenta
        </Link>
      </p>
    </AuthCard>
  );
}
