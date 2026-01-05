"use client";

import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import { FlaskConical } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SignInContent() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const error = searchParams.get("error");

  const handleVsethLogin = () => {
    signIn("keycloak", { callbackUrl });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <FlaskConical size={48} />
          <span>VCS</span>
        </div>

        <h1 className="auth-title">{t("signIn")}</h1>

        {error && (
          <div className="auth-error">
            {error === "OAuthSignin" && "Fehler beim Starten der Anmeldung"}
            {error === "OAuthCallback" && "Fehler bei der Rückgabe von VSETH"}
            {error === "OAuthCreateAccount" && "Fehler beim Erstellen des Kontos"}
            {error === "Callback" && "Callback-Fehler"}
            {error === "AccessDenied" && "Zugriff verweigert"}
            {error === "Default" && "Ein Fehler ist aufgetreten"}
          </div>
        )}

        <div className="auth-providers">
          <button
            onClick={handleVsethLogin}
            className="btn btn-vseth"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="vseth-icon"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            {t("signInWith", { provider: "VSETH" })}
          </button>
        </div>

        <p className="auth-info">
          {t("vsethInfo")}
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-card">Loading...</div></div>}>
      <SignInContent />
    </Suspense>
  );
}
