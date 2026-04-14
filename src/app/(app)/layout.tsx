import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { CurrentUserProvider } from "@/components/providers/current-user-provider";
import { TopBar } from "@/components/layout/top-bar";
import { logoutAction } from "./actions/auth";

/**
 * Protected app layout — fetches the current user, redirects to /login if
 * absent, then injects the user into the client tree via context and renders
 * the TopBar.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    // Belt and suspenders — proxy already handles this, but a server-side
    // guard avoids any leak of layout content to unauthenticated users.
    redirect("/login");
  }

  return (
    <CurrentUserProvider user={user}>
      <TopBar
        user={{ displayName: user.displayName, email: user.email }}
        logoutAction={logoutAction}
      />
      {children}
    </CurrentUserProvider>
  );
}
