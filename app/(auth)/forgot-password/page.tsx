import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/shells/AuthShell';
import { ForgotPasswordForm } from './ForgotPasswordForm';

export const metadata: Metadata = { title: 'Recuperar acceso · BeWay' };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      aside={
        <p className="max-w-[18ch] font-heading text-h2 text-fg-on-inverse">Volver a entrar es fácil.</p>
      }
    >
      <header className="flex flex-col gap-3">
        <p className="text-xs font-semibold uppercase tracking-eyebrow text-fg-muted">Recuperar acceso</p>
        <h1 className="text-h2 font-heading text-fg-heading">Recupera tu acceso</h1>
        <p className="text-fg-muted">Te enviaremos un enlace para crear una contraseña nueva.</p>
      </header>
      <ForgotPasswordForm />
      <Link href="/login" className="text-sm font-semibold text-fg-accent underline-offset-4 hover:underline">
        Volver a iniciar sesión
      </Link>
    </AuthCard>
  );
}
