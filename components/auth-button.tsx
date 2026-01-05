"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { LogIn, LogOut } from "lucide-react";

export function AuthButton() {
  const { data: session, status } = useSession();
  const t = useTranslations("header");

  if (status === "loading") {
    return (
      <button className="header-icon-btn" disabled>
        <LogIn size={20} />
      </button>
    );
  }

  if (session) {
    return (
      <button
        onClick={() => signOut({ callbackUrl: "/" })}
        className="header-icon-btn"
        aria-label={t("logout")}
        title={t("logout")}
      >
        <LogOut size={20} />
      </button>
    );
  }

  return (
    <button
      onClick={() => signIn("vseth")}
      className="header-icon-btn"
      aria-label={t("login")}
      title={t("login")}
    >
      <LogIn size={20} />
    </button>
  );
}
