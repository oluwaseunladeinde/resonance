import type { Metadata } from "next";
import { Inter, DM_Mono } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import "./globals.css";

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Resonance — AI Recruiter Voice Agent',
  description: 'Import candidates. AI calls them. Interviews scheduled. ScreenAI automates your entire initial screening process with intelligent voice agents.',
  keywords: 'AI recruiter, voice agent, automated screening, HR tech, candidate screening, interview scheduling',
  openGraph: {
    title: 'Resonance — AI Recruiter Voice Agent',
    description: 'Import candidates. AI calls them. Interviews scheduled.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      /**
       * After sign-in  → /dashboard
       * After sign-up  → /dashboard  (syncUser() runs on first load)
       * After sign-out → / (landing page)
       *
       * These can also be set in Clerk Dashboard → Paths, but setting them
       * here keeps the config in code and version-controlled.
       */
      afterSignOutUrl="/"
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
    >
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${inter.variable} ${dmMono.variable}`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
