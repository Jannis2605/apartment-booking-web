"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { ArrowRight, Home as HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Icon } from "@/components/icon";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

/**
 * LoginForm — client component that drives the loginAction.
 * Uses the React 19 form-action APIs (useActionState + useFormStatus) so the
 * pending state is automatic and the typed values survive a server validation
 * round-trip.
 */
export default function LoginForm({ next }: { next: string }) {
  const t = useTranslations("login");
  const [state, action] = useActionState(loginAction, initialState);

  const errorMessage = state.error
    ? translateError(state.error, t)
    : undefined;

  return (
    <div className="rounded-3xl border border-cream-200 bg-white/80 backdrop-blur-sm shadow-cozy p-7 md:p-9 space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-cream-100 grid place-items-center text-stone-700">
          <Icon as={HomeIcon} className="h-6 w-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900">
          {t("title")}
        </h1>
        <p className="text-sm text-stone-600">{t("subtitle")}</p>
      </div>

      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <div className="space-y-1.5">
          <Label htmlFor="email">{t("emailLabel")}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder={t("emailPlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">{t("passwordLabel")}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder={t("passwordPlaceholder")}
          />
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
          >
            {errorMessage}
          </p>
        ) : null}

        <SubmitButton />
      </form>

      <p className="text-center text-xs text-stone-500">{t("help")}</p>
    </div>
  );
}

function SubmitButton() {
  const t = useTranslations("login");
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? t("submitting") : t("submit")}
      {!pending && <Icon as={ArrowRight} className="h-4 w-4" />}
    </Button>
  );
}

/**
 * Map error codes that the server action produced into translated copy.
 * The action returns a stable error key plus a fallback message so
 * unknown errors still surface to the user.
 */
function translateError(
  error: string,
  t: ReturnType<typeof useTranslations<"login">>
): string {
  if (error === "errors.empty" || error === "errors.invalid") {
    return t(error as "errors.empty" | "errors.invalid");
  }
  return error;
}
