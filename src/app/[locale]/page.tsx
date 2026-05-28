import { setRequestLocale } from "next-intl/server";
import { LandingPage } from "@/components/landing/landing-page";

type Props = {
  params: { locale: string };
};

export default async function HomePage({ params }: Props) {
  const { locale } = params;
  setRequestLocale(locale);

  return <LandingPage />;
}
