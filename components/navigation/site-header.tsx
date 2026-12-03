'use client';

import Link from 'next/link';
import type {UserProfile} from '@/lib/books-data';

interface SiteHeaderProps {
  user?: UserProfile | null;
  onOpenRequestModal?: () => void;
}

export function SiteHeader({user = null, onOpenRequestModal}: SiteHeaderProps) {
  return (
    <header className="relative z-30 border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="3DBook reading room home"
          className="flex shrink-0 items-baseline gap-1 text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span className="font-serif text-3xl font-medium tracking-[-0.04em]">
            3D
          </span>
          <span className="text-sm font-semibold uppercase tracking-[0.15em]">
            Book
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="order-3 flex w-full items-center gap-6 border-t border-border pt-3 text-xs font-medium uppercase tracking-[0.1em] text-foreground/70 md:order-none md:w-auto md:border-0 md:pt-0"
        >
          <Link href="/#hero" className="transition-colors hover:text-accent">
            Home
          </Link>
          <Link href="/#catalogue" className="transition-colors hover:text-accent">
            Catalogue
          </Link>
          <Link href="/categories" className="transition-colors hover:text-accent">
            Subjects
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          {onOpenRequestModal ? (
            <button
              type="button"
              onClick={onOpenRequestModal}
              className="hidden border-b border-foreground/30 py-1 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:inline-flex"
            >
              Request a book
            </button>
          ) : (
            <Link
              href="/#catalogue"
              className="hidden border-b border-foreground/30 py-1 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:inline-flex"
            >
              Browse books
            </Link>
          )}
          <Link
            href="/account"
            className="inline-flex min-h-10 items-center justify-center border border-accent bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {user ? 'My library' : 'Sign in'}
          </Link>
        </div>
      </div>
    </header>
  );
}
