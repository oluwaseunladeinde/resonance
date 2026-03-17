/**
 * middleware.ts
 * ---------------------------------------------------------------------------
 * Clerk's middleware runs on every matched request.
 *
 * PUBLIC ROUTES  — accessible without signing in
 * PROTECTED      — everything else redirects to /sign-in
 *
 * clerkMiddleware() is the v6 API (replaces authMiddleware).
 * isPublicRoute() returns true → Clerk lets the request through.
 * isPublicRoute() returns false → Clerk enforces authentication.
 */

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
    '/',                          // landing page
    '/sign-in(.*)',               // Clerk hosted sign-in
    '/sign-up(.*)',               // Clerk hosted sign-up
    '/api/webhooks/clerk(.*)',    // Clerk webhook — must never be gated
    '/interview(.*)',             // Interview portal — public link, no auth required
])

export default clerkMiddleware(async (auth, req) => {
    if (!isPublicRoute(req)) {
        await auth.protect()        // redirects to sign-in if unauthenticated
    }
})

export const config = {
    matcher: [
        // Run on all routes except Next.js internals and static files
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        '/(api|trpc)(.*)',
    ],
}