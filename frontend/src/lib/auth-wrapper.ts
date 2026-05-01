"use server";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "~/lib/auth";
import { env } from "~/env";

export interface AuthSession {
  user: {
    id: string;
    name?: string;
    email?: string;
  };
}

/**
 * Mock session for development purposes when auth checks are disabled
 */
const MOCK_SESSION: AuthSession = {
  user: {
    id: "pSFt4alvAQnKxgGJDhP9don0LQMLX9cX",
    name: "ilhan",
    email: "ilhan@test.com",
  },
};

/**
 * Reusable authentication wrapper that checks for user session
 * and optionally redirects to sign-in if not authenticated.
 *
 * In development, you can disable auth checks by setting DISABLE_AUTH_CHECKS=true
 * in your environment variables.
 *
 * @param options.redirectTo - Path to redirect to if not authenticated (default: "/auth/sign-in")
 * @param options.allowNull - If true, returns null instead of redirecting when not authenticated
 * @returns Session object or null (if allowNull is true and not authenticated)
 */
export const requireAuth = cache(
  async (
    options: {
      redirectTo?: string;
      allowNull?: boolean;
    } = {},
  ): Promise<AuthSession | null> => {
    const { redirectTo = "/auth/sign-in", allowNull = false } = options;

    // Skip auth checks in development if disabled
    if (env.NODE_ENV === "development" && env.DISABLE_AUTH_CHECKS) {
      console.log("⚠️  Authentication checks disabled for development");
      return MOCK_SESSION;
    }

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      if (allowNull) {
        return null;
      }
      redirect(redirectTo);
    }

    return session as AuthSession;
  },
);

/**
 * Get the current session without redirecting if not authenticated
 * @returns Session object or null
 */
export async function getOptionalAuth(): Promise<AuthSession | null> {
  return requireAuth({ allowNull: true });
}

/**
 * Helper function to get authenticated session for use in server actions
 * Use this inside your server actions instead of the withAuth wrapper
 * @param options - Auth options
 * @returns Session object
 */
export async function getAuthenticatedSession(options?: {
  redirectTo?: string;
}): Promise<AuthSession> {
  const session = await requireAuth(options);
  return session!;
}
