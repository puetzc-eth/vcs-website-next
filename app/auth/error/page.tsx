"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FlaskConical, AlertTriangle } from "lucide-react";
import { Suspense } from "react";

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const errorMessages: Record<string, { de: string; en: string }> = {
    Configuration: {
      de: "Es gibt ein Problem mit der Server-Konfiguration.",
      en: "There is a problem with the server configuration.",
    },
    AccessDenied: {
      de: "Zugriff verweigert. Sie haben keine Berechtigung.",
      en: "Access denied. You do not have permission.",
    },
    Verification: {
      de: "Der Verifizierungslink ist abgelaufen oder wurde bereits verwendet.",
      en: "The verification link has expired or has already been used.",
    },
    Default: {
      de: "Ein unbekannter Fehler ist aufgetreten.",
      en: "An unknown error has occurred.",
    },
  };

  const errorMessage = error ? errorMessages[error] || errorMessages.Default : errorMessages.Default;

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo error">
          <AlertTriangle size={48} />
        </div>

        <h1 className="auth-title">Fehler / Error</h1>

        <div className="auth-error-message">
          <p>{errorMessage.de}</p>
          <p>{errorMessage.en}</p>
          {error && <code className="error-code">Error: {error}</code>}
        </div>

        <div className="auth-actions">
          <Link href="/auth/signin" className="btn btn-primary">
            Erneut versuchen / Try again
          </Link>
          <Link href="/de" className="btn btn-secondary">
            Zur Startseite / Back to home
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
