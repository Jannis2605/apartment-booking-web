"use client";

import { createContext, type ReactNode } from "react";
import type { AppUser } from "@/types/user";

/**
 * Plain context for the current user.
 * Filled by the protected (app) layout from a Server Component.
 * Reads happen via the useCurrentUser hook.
 */
export const CurrentUserContext = createContext<AppUser | null>(null);

export function CurrentUserProvider({
  user,
  children,
}: {
  user: AppUser;
  children: ReactNode;
}) {
  return (
    <CurrentUserContext.Provider value={user}>
      {children}
    </CurrentUserContext.Provider>
  );
}
