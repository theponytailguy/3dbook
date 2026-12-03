import 'server-only';

import {headers} from 'next/headers';
import {auth} from '@/lib/auth';
import type {UserProfile} from '@/lib/books-data';

export async function getSessionUser() {
  const session = await auth.api.getSession({headers: await headers()});
  return session?.user ?? null;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}

export function isAdminEmail(email: string) {
  const allowedEmails = new Set(
    (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean)
  );
  return allowedEmails.has(email.trim().toLowerCase());
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdminEmail(user.email)) throw new Error('Forbidden');
  return user;
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const user = await getSessionUser();
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    display_name: user.name,
    role: isAdminEmail(user.email) ? 'admin' : 'reader',
    created_at: new Date(user.createdAt).toISOString(),
  };
}
