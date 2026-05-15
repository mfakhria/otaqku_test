import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'otaQku Quiz & Report',
  description: 'Quiz attempts, analytics, and server-side PDF reports'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
