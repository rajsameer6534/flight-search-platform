import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SkyMatrix | Next-Gen Multi-Origin Flight Search & Comparison',
  description: 'Search, compare, and discover flights with multi-origin group comparison, multi-city routing, and Savvy AI search.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased font-sans text-slate-900 bg-slate-50 min-h-screen flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
