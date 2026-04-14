"use client";

import { useContext } from "react";
import { CurrentUserContext } from "@/components/providers/current-user-provider";
import type { AppUser } from "@/types/user";

/**
 * useCurrentUser — read the authenticated user from the React tree.
 * The user is filled by the (app)/layout server component and passed to
 * CurrentUserProvider.  Throws if used outside of an authenticated tree.
 */
export function useCurrentUser(): AppUser {
  const user = useContext(CurrentUserContext);
  if (!user) {
    throw new Error(
      "useCurrentUser must be used inside an authenticated layout"
    );
  }
  return user;
}

/** Optional variant that returns null instead of throwing. */
export function useCurrentUserOptional(): AppUser | null {
  return useContext(CurrentUserContext);
}
