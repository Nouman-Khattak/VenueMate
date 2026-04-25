import { LoginForm } from "@/components/auth/login-form";
import { getCurrentAdminUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentAdminUser();

  if (user) {
    redirect(params.next ?? "/dashboard");
  }

  return <LoginForm nextPath={params.next ?? "/dashboard"} />;
}
