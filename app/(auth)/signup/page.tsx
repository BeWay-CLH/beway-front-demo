import type { Metadata } from 'next';
import { StepNav } from '@ds';
import { AuthCard } from '@/components/shells/AuthShell';
import { SignupFlow } from './SignupFlow';

export const metadata: Metadata = { title: 'Crear cuenta · BeWay' };

/* Registro (ficha 35). Los pasos de formación e intereses viven en el onboarding del perfil, tras crear la cuenta (BE-044). */
export default function SignupPage() {
  return (
    <AuthCard
      aside={
        <>
          <div className="flex flex-col gap-4">
            <p className="font-heading text-h2 text-fg-on-inverse">Tu perfil empieza en privado.</p>
            <p className="text-fg-on-inverse-muted">Solo lo ves tú hasta que decidas mostrarlo.</p>
          </div>
          <StepNav
            title="Tu registro"
            onInverse
            current={0}
            completed={[]}
            percent={33}
            meta="Paso 1 de 3"
            steps={[
              { label: 'Cuenta', hint: 'Datos de acceso' },
              { label: 'Formación', hint: 'Después, en tu perfil' },
              { label: 'Intereses', hint: 'Después, en tu perfil' },
            ]}
          />
        </>
      }
    >
      <header className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-eyebrow text-fg-muted">Crear cuenta</p>
        <h1 className="text-h2 font-heading text-fg-heading">Tu próximo paso.</h1>
      </header>
      <SignupFlow />
    </AuthCard>
  );
}
