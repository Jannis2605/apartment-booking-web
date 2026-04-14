import { getTranslations } from "next-intl/server";
import LoginForm from "./login-form";

interface PageProps {
  searchParams: Promise<{ next?: string }>;
}

export async function generateMetadata() {
  const t = await getTranslations("login");
  return { title: t("metaTitle") };
}

/**
 * Login page — wraps the client-side form so the server can read searchParams
 * (for the `next` redirect parameter set by the proxy).
 */
export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const next = params.next ?? "/";
  return <LoginForm next={next} />;
}
