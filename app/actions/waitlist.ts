'use server';

import {db} from '@/lib/db';
import {waitlist} from '@/lib/db/schema';

export async function joinWaitlist(
  submittedEmail: string
): Promise<{ok: true} | {ok: false; message: string}> {
  if (typeof submittedEmail !== 'string') {
    return {ok: false, message: 'Please enter a valid email address.'};
  }

  const email = submittedEmail.trim().toLowerCase();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return {ok: false, message: 'Please enter a valid email address.'};
  }

  try {
    await db.insert(waitlist).values({email}).onConflictDoNothing({
      target: waitlist.email,
    });
    return {ok: true};
  } catch {
    return {
      ok: false,
      message: 'We could not add you right now. Please try again.',
    };
  }
}
