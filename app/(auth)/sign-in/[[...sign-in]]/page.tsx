/**
 * app/(auth)/sign-in/[[...sign-in]]/page.tsx
 * ---------------------------------------------------------------------------
 * Clerk's <SignIn /> component handles all sign-in flows including:
 * - Email + password
 * - Magic link / OTP
 * - OAuth (Google, GitHub, etc. — configured in Clerk Dashboard)
 *
 * The [[...sign-in]] catch-all segment is REQUIRED by Clerk so it can
 * manage its own internal multi-step routing (e.g. /sign-in/factor-one).
 *
 * appearance — maps Clerk's UI variables to ScreenAI's design tokens.
 */

import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
    return (
        <SignIn
            appearance={{
                variables: {
                    colorPrimary: '#00FF88',
                    colorBackground: '#12121A',
                    colorInputBackground: '#1C1C28',
                    colorInputText: '#F0F0F8',
                    colorText: '#F0F0F8',
                    colorTextSecondary: '#9898B8',
                    colorNeutral: '#2A2A3D',
                    colorDanger: '#FF6B35',
                    borderRadius: '0.75rem',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '15px',
                },
                elements: {
                    // Outer card
                    card: {
                        backgroundColor: '#12121A',
                        border: '1px solid rgba(0,255,136,0.15)',
                        boxShadow: '0 0 40px rgba(0,255,136,0.08), 0 8px 32px rgba(0,0,0,0.5)',
                        borderRadius: '1rem',
                    },
                    // Header
                    headerTitle: {
                        color: '#F0F0F8',
                        fontWeight: '700',
                    },
                    headerSubtitle: {
                        color: '#9898B8',
                    },
                    // Social buttons
                    socialButtonsBlockButton: {
                        backgroundColor: '#1C1C28',
                        border: '1px solid rgba(0,255,136,0.15)',
                        color: '#F0F0F8',
                        '&:hover': {
                            backgroundColor: '#2A2A3D',
                            borderColor: 'rgba(0,255,136,0.3)',
                        },
                    },
                    socialButtonsBlockButtonText: {
                        color: '#F0F0F8',
                    },
                    // Divider
                    dividerLine: {
                        backgroundColor: 'rgba(0,255,136,0.12)',
                    },
                    dividerText: {
                        color: '#6B6B8A',
                    },
                    // Form labels & inputs
                    formFieldLabel: {
                        color: '#C4C4D8',
                    },
                    formFieldInput: {
                        backgroundColor: '#1C1C28',
                        border: '1px solid rgba(0,255,136,0.15)',
                        color: '#F0F0F8',
                        '&:focus': {
                            borderColor: '#00FF88',
                            boxShadow: '0 0 0 2px rgba(0,255,136,0.15)',
                        },
                    },
                    // Primary action button
                    formButtonPrimary: {
                        backgroundColor: '#00FF88',
                        color: '#0A0A0F',
                        fontWeight: '600',
                        '&:hover': {
                            backgroundColor: '#00CC6A',
                        },
                    },
                    // Footer links
                    footerActionLink: {
                        color: '#00FF88',
                        '&:hover': {
                            color: '#4DFFCC',
                        },
                    },
                    // Internal nav links
                    identityPreviewEditButton: {
                        color: '#00FF88',
                    },
                },
            }}
        />
    )
}