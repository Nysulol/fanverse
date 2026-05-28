import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { setRequestLocale } from "next-intl/server";

type Props = {
  params: { locale: string };
};

export default function LoginPage({ params }: Props) {
  setRequestLocale(params.locale);

  return (
    <div className="flex min-h-[70vh] items-center px-6 py-16">
      <Suspense>
        <AuthForm />
      </Suspense>
    </div>
  );
}
