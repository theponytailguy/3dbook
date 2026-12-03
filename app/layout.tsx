import type {Metadata} from 'next';
import {Newsreader, IBM_Plex_Sans} from 'next/font/google';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
});

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex',
});

export const metadata: Metadata = {
  title: '3DBook — The Digital Reading Room',
  description:
    'A considered digital reading room for archival editions, monographs, and books made to be read page by page.',
  openGraph: {
    title: '3DBook — The Digital Reading Room',
    description:
      'A considered digital reading room for archival editions, monographs, and books made to be read page by page.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '3DBook — The Digital Reading Room',
    description:
      'A considered digital reading room for archival editions, monographs, and books made to be read page by page.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plex.variable} bg-background`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="bg-background font-sans text-foreground antialiased selection:bg-accent/20 selection:text-foreground"
      >
        {children}
      </body>
    </html>
  );
}
