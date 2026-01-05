"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FlaskConical, AlertTriangle } from "lucide-react";
import { Suspense } from "react";

function ErrorContent() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const errorMessages: Record<string, string> = {
    Configuration: "Es gibt ein Problem mit der Server-Konfiguration.",
    AccessDenied: "Zugriff verweigert. Sie haben keine Berechtigung.",
    Verification: "Der Verifizierungslink ist abgelaufen oder wurde bereits verwendet.",
    Default: "Ein unbekannter Fehler ist aufgetreten.",
  };

  const errorMessage = error ? errorMessages[error] || errorMessages.Default : errorMessages.Default;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo error">
          <AlertTriangle size={48} />
        </div>

        <h1 className="auth-title">{t("error")}</h1>

        <div className="auth-error-message">
          <p>{errorMessage}</p>
          {error && <code className="error-code">Error: {error}</code>}
        </div>

        <div className="auth-actions">
          <Link href="/auth/signin" className="btn btn-primary">
            {t("tryAgain")}
          </Link>
          <Link href="/" className="btn btn-secondary">
            {t("backToHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-card">Loading...</div></div>}>
      <ErrorContent />
    </Suspense>
  );
}
