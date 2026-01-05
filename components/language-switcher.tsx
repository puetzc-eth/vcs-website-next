"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = () => {
    const newLocale = locale === "de" ? "en" : "de";
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <button
      onClick={switchLocale}
      className="header-icon-btn"
      aria-label={`Switch to ${locale === "de" ? "English" : "Deutsch"}`}
      title={`Switch to ${locale === "de" ? "English" : "Deutsch"}`}
    >
      <Globe size={20} />
    </button>
  );
}
