'use client';

import React, {useState} from 'react';
import Link from 'next/link';
import {joinWaitlist} from '@/app/actions/waitlist';
import {X, CheckCircle2, ArrowRight, ArrowUp} from 'lucide-react';

type LegalTab = 'privacy' | 'terms' | 'copyright' | null;

interface SiteFooterProps {
  onOpenRequestModal?: () => void;
}


export function SiteFooter({onOpenRequestModal}: SiteFooterProps) {
  const [activeLegalModal, setActiveLegalModal] = useState<LegalTab>(null);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [waitlistPending, setWaitlistPending] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const handleWaitlistSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setWaitlistError(null);
    setWaitlistPending(true);

    try {
      const result = await joinWaitlist(waitlistEmail);
      if (!result.ok) {
        setWaitlistError(result.message);
        return;
      }

      setWaitlistSubmitted(true);
      setWaitlistEmail('');
    } catch {
      setWaitlistError('We could not add you right now. Please try again.');
    } finally {
      setWaitlistPending(false);
    }
  };

  const handleBackToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  return (
    <footer className="border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-[1320px] px-5 pb-7 sm:px-8 lg:px-12">
        <section className="grid gap-9 border-b border-border py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] lg:items-end lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              A letter from the reading room
            </p>
            <h2 className="mt-4 max-w-[14ch] font-serif text-4xl font-medium leading-[0.98] tracking-[-0.03em] text-foreground sm:text-5xl">
              A note for the curious reader.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground/70">
              New editions and small discoveries, sent only when there is
              something worth sharing.
            </p>
          </div>

          <div className="w-full max-w-xl lg:justify-self-end">
            {waitlistSubmitted ? (
              <div aria-live="polite" className="flex items-center gap-3 border-y border-border py-4 text-sm text-accent">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  You&apos;re on the waitlist. We&apos;ll write when there is a new
                  edition to share.
                </span>
              </div>
            ) : (
              <form onSubmit={handleWaitlistSubmit} className="space-y-3" aria-busy={waitlistPending}>
                <div className="flex flex-col border-y border-border sm:flex-row sm:items-stretch">
                  <input
                    type="email"
                    required
                    disabled={waitlistPending}
                    value={waitlistEmail}
                    onChange={(event) => setWaitlistEmail(event.target.value)}
                    placeholder="Your email address"
                    aria-label="Enter your email to join the waitlist"
                    className="min-w-0 flex-1 bg-transparent px-1 py-4 text-sm text-foreground placeholder:text-foreground/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={waitlistPending}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 border-t border-accent bg-accent px-5 py-3 text-xs font-semibold text-accent-foreground transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60 sm:my-2 sm:border-t-0"
                  >
                    <span>{waitlistPending ? 'Joining…' : 'Join the list'}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
                {waitlistError ? (
                  <p role="alert" className="text-xs text-red-700">{waitlistError}</p>
                ) : (
                  <p className="text-xs leading-relaxed text-foreground/60">
                    One email when we have something to share. Unsubscribe any
                    time.
                  </p>
                )}
              </form>
            )}
          </div>
        </section>

        {/* Middle 4-Column Navigation & Brand Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: 3DBook Brand + Rights Pill */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="inline-flex items-baseline text-3xl font-serif-display tracking-tight"
            >
              <span className="text-accent font-normal">3D</span>
              <span className="text-foreground font-semibold">Book</span>
            </Link>

            <p className="text-xs sm:text-[13px] text-foreground/70 max-w-xs leading-relaxed">
              A reading room for archival volumes and independent editions, presented one page at a time.
            </p>

            <p className="pt-1 text-xs leading-relaxed text-foreground/60">
              Every edition is shared with its rights and source noted.
            </p>
          </div>

          {/* Column 2: EXPLORE (01–05) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              Explore
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-foreground">
              <li className="flex items-baseline">
                <Link
                  href="/#hero"
                  className="hover:text-accent transition-colors"
                >
                  Home
                </Link>
              </li>
              <li className="flex items-baseline">
                <Link
                  href="/#catalogue"
                  className="hover:text-accent transition-colors"
                >
                  The catalogue
                </Link>
              </li>
              <li className="flex items-baseline">
                <Link
                  href="/categories"
                  className="hover:text-accent transition-colors"
                >
                  Subject index
                </Link>
              </li>
              <li className="flex items-baseline">
                {onOpenRequestModal ? (
                  <button
                    type="button"
                    onClick={onOpenRequestModal}
                    className="hover:text-accent transition-colors cursor-pointer text-left"
                  >
                    Request a book
                  </button>
                ) : (
                  <Link
                    href="/#catalogue"
                    className="hover:text-accent transition-colors"
                  >
                    Request a book
                  </Link>
                )}
              </li>
              <li className="flex items-baseline">
                <Link
                  href="/account"
                  className="hover:text-accent transition-colors"
                >
                  Reader Library
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: LEGAL & RIGHTS (06–08) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              Legal & Rights
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-foreground">
              <li className="flex items-baseline">
                <button
                  type="button"
                  onClick={() => setActiveLegalModal('privacy')}
                  className="hover:text-accent transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li className="flex items-baseline">
                <button
                  type="button"
                  onClick={() => setActiveLegalModal('terms')}
                  className="hover:text-accent transition-colors cursor-pointer text-left"
                >
                  Terms of Service
                </button>
              </li>
              <li className="flex items-baseline">
                <button
                  type="button"
                  onClick={() => setActiveLegalModal('copyright')}
                  className="hover:text-accent transition-colors cursor-pointer text-left"
                >
                  Copyright & Removal
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: READER ACCOUNT (09–11 + Social Circles) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              Reader Account
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-foreground">
              <li className="flex items-baseline">
                <Link
                  href="/account"
                  className="hover:text-accent transition-colors"
                >
                  Sign in
                </Link>
              </li>
              <li className="flex items-baseline">
                <Link
                  href="/account"
                  className="hover:text-accent transition-colors"
                >
                  My Library
                </Link>
              </li>
              <li className="flex items-baseline">
                <Link
                  href="/account"
                  className="hover:text-accent transition-colors"
                >
                  Bookmarks
                </Link>
              </li>
            </ul>


          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-5 text-xs text-foreground/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} 3DBook Reading Room. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            <span>Made for readers, with permission.</span>
            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex items-center gap-2 py-1 text-xs font-medium text-foreground/70 transition-colors hover:text-accent"
            >
              <span>Back to top</span>
              <ArrowUp aria-hidden="true" size={14} className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Policy Modal so every legal link works predictably */}
      {activeLegalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
        >
          <div className="w-full max-w-xl rounded-none bg-background border border-border p-6 sm:p-8 shadow-xl text-foreground">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2
                id="legal-modal-title"
                className="text-2xl font-serif-display font-semibold text-foreground"
              >
                {activeLegalModal === 'privacy' && 'Privacy Policy'}
                {activeLegalModal === 'terms' && 'Terms of Service'}
                {activeLegalModal === 'copyright' &&
                  'Copyright & Content Removal Policy'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                aria-label="Close modal"
                className="p-2 rounded-none text-foreground/60 hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
              >
                <X size={20} className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-foreground/70 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              {activeLegalModal === 'privacy' && (
                <>
                  <p>
                    3DBook collects only the minimum account and reading-progress
                    information needed to save your bookmarks, current page
                    positions, and uploaded or embedded books.
                  </p>
                  <p>
                    Publicly published books can be read without registration.
                    When signed in, your reading progress and bookmarks are
                    scoped strictly to your user session and can be deleted at
                    any time from the Account page.
                  </p>
                </>
              )}
              {activeLegalModal === 'terms' && (
                <>
                  <p>
                    By using 3DBook, you agree to upload or embed only books and
                    PDF documents for which you hold distribution rights,
                    explicit permission, or verified Public Domain / Creative
                    Commons licenses.
                  </p>
                  <p>
                    Browser-based reading interfaces render visible pages to the
                    client display and cannot guarantee technical DRM prevention
                    against screenshots. Do not upload confidential or
                    unauthorized third-party manuscripts.
                  </p>
                </>
              )}
              {activeLegalModal === 'copyright' && (
                <>
                  <p>
                    A PDF being available online does not automatically permit
                    redistribution. 3DBook publishes only original works,
                    verified public-domain monographs, appropriately licensed
                    works (such as CC BY-SA 4.0), or materials with explicit
                    owner permission.
                  </p>
                  <p>
                    Administrators can unpublish or permanently remove any book
                    immediately from the Account & Publishing console upon
                    rights review.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="px-4 py-2 text-xs font-medium text-accent-foreground bg-accent rounded-none hover:bg-foreground transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
