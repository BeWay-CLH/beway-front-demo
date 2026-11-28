import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireSession } from '@/lib/session';
import { getProfileActivity } from '@/lib/services/dashboard';
import { getCredentials } from '@/lib/services/credentials';
import { getAccountSettings, getProfileForm } from '@/lib/services/profiles';
import { ProfileEditor } from './ProfileEditor';

export const metadata: Metadata = { title: 'Mi perfil y CV · BeWay', robots: { index: false } };

/* Perfil propio, editable (fichas 23-24). La visibilidad y la actividad se leen aquí; la pantalla no las cambia. */
export default async function EditProfilePage() {
  const session = await requireSession();
  const [form, settings, activity, credentials] = await Promise.all([
    getProfileForm(session.userId),
    getAccountSettings(session.userId),
    getProfileActivity(session.userId),
    getCredentials(session.userId),
  ]);
  if (!form || !settings) notFound();
  return (
    <ProfileEditor
      initial={form}
      username={settings.username}
      visibility={settings.visibility}
      activity={activity}
      credentials={credentials}
    />
  );
}
