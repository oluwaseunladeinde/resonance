/**
 * app/(auth)/sign-up/[[...sign-up]]/page.tsx
 * ---------------------------------------------------------------------------
 * Clerk's <SignUp /> component — same theming as sign-in for consistency.
 *
 * After a successful sign-up, Clerk fires a `user.created` webhook to
 * /api/webhooks/clerk which writes the new user to the database.
 *
 * The `afterSignUpUrl` prop sends the user to /dashboard on completion
 * (configured here AND in Clerk Dashboard → Paths for consistency).
 */

import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
    return (
        <SignUp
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
                    card: {
                        backgroundColor: '#12121A',
                        border: '1px solid rgba(0,255,136,0.15)',
                        boxShadow: '0 0 40px rgba(0,255,136,0.08), 0 8px 32px rgba(0,0,0,0.5)',
                        borderRadius: '1rem',
                    },
                    headerTitle: {
                        color: '#F0F0F8',
                        fontWeight: '700',
                    },
                    headerSubtitle: {
                        color: '#9898B8',
                    },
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
                    dividerLine: {
                        backgroundColor: 'rgba(0,255,136,0.12)',
                    },
                    dividerText: {
                        color: '#6B6B8A',
                    },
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
                    formButtonPrimary: {
                        backgroundColor: '#00FF88',
                        color: '#0A0A0F',
                        fontWeight: '600',
                        '&:hover': {
                            backgroundColor: '#00CC6A',
                        },
                    },
                    footerActionLink: {
                        color: '#00FF88',
                        '&:hover': {
                            color: '#4DFFCC',
                        },
                    },
                },
            }}
        />
    )
}