"use client";

import { signIn } from "next-auth/react";
import { FlaskConical } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SignInContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/de";
  const error = searchParams.get("error");

  const handleVsethLogin = () => {
    signIn("vseth", { callbackUrl });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <FlaskConical size={48} />
          <span>VCS</span>
        </div>

        <h1 className="auth-title">Anmelden / Sign in</h1>

        {error && (
          <div className="auth-error">
            {error === "OAuthSignin" && "Fehler beim Starten der Anmeldung / Error starting sign in"}
            {error === "OAuthCallback" && "Fehler bei der Rückgabe / Callback error"}
            {error === "OAuthCreateAccount" && "Fehler beim Erstellen des Kontos / Error creating account"}
            {error === "Callback" && "Callback-Fehler / Callback error"}
            {error === "AccessDenied" && "Zugriff verweigert / Access denied"}
            {!["OAuthSignin", "OAuthCallback", "OAuthCreateAccount", "Callback", "AccessDenied"].includes(error) && "Ein Fehler ist aufgetreten / An error occurred"}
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
            Mit VSETH anmelden / Sign in with VSETH
          </button>
        </div>

        <p className="auth-info">
          Melden Sie sich mit Ihrem VSETH/ETH-Account an.
          <br />
          Sign in with your VSETH/ETH account.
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
