import type { ReactNode } from "react";
import { LocaleToggle } from "@/components/layout/locale-toggle";

/**
 * Auth layout — minimal frame used for the login screen.
 * No TopBar (we are not signed in yet) but we keep the language toggle in
 * the corner so international colleagues can switch before they sign in.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex justify-end px-4 sm:px-6 lg:px-8 pt-4">
        <LocaleToggle variant="light" />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
