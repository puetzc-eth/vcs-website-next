"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Check, Loader2, AlertCircle } from "lucide-react";

interface EventRegistrationFormProps {
  eventId: string;
  isFull: boolean;
  locale: string;
}

const translations = {
  de: {
    name: "Name",
    email: "E-Mail",
    dietaryRestrictions: "Diät / Allergien (optional)",
    comments: "Bemerkungen (optional)",
    register: "Anmelden",
    registerWaitlist: "Auf Warteliste setzen",
    registering: "Wird angemeldet...",
    success: "Erfolgreich angemeldet!",
    waitlistSuccess: "Du wurdest auf die Warteliste gesetzt.",
    error: "Anmeldung fehlgeschlagen",
    full: "Ausgebucht",
    fullDescription: "Du kannst dich auf die Warteliste setzen.",
  },
  en: {
    name: "Name",
    email: "Email",
    dietaryRestrictions: "Dietary restrictions / Allergies (optional)",
    comments: "Comments (optional)",
    register: "Register",
    registerWaitlist: "Join waitlist",
    registering: "Registering...",
    success: "Successfully registered!",
    waitlistSuccess: "You have been added to the waitlist.",
    error: "Registration failed",
    full: "Fully booked",
    fullDescription: "You can join the waitlist.",
  },
};

export default function EventRegistrationForm({ eventId, isFull, locale }: EventRegistrationFormProps) {
  const { data: session } = useSession();
  const t = translations[locale as keyof typeof translations] || translations.de;
  
  const [formData, setFormData] = useState({
    name: session?.user?.name || "",
    email: session?.user?.email || "",
    dietaryRestrictions: "",
    comments: "",
  });
  
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "waitlist" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t.error);
      }

      setStatus(data.status === "WAITLIST" ? "waitlist" : "success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : t.error);
    }
  };

  if (status === "success") {
    return (
      <div className="registration-success">
        <Check size={32} />
        <p>{t.success}</p>
      </div>
    );
  }

  if (status === "waitlist") {
    return (
      <div className="registration-success waitlist">
        <AlertCircle size={32} />
        <p>{t.waitlistSuccess}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="registration-form">
      {isFull && (
        <div className="full-notice">
          <AlertCircle size={18} />
          <div>
            <strong>{t.full}</strong>
            <p>{t.fullDescription}</p>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="error-notice">
          <AlertCircle size={18} />
          {errorMessage}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="name">{t.name} *</label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">{t.email} *</label>
        <input
          type="email"
          id="email"
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="dietary">{t.dietaryRestrictions}</label>
        <input
          type="text"
          id="dietary"
          value={formData.dietaryRestrictions}
          onChange={(e) => setFormData(prev => ({ ...prev, dietaryRestrictions: e.target.value }))}
        />
      </div>

      <div className="form-group">
        <label htmlFor="comments">{t.comments}</label>
        <textarea
          id="comments"
          value={formData.comments}
          onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
          rows={3}
        />
      </div>

      <button
        type="submit"
        className={`btn-primary ${isFull ? "waitlist" : ""}`}
        disabled={status === "loading"}
        style={{ width: "100%", justifyContent: "center" }}
      >
        {status === "loading" ? (
          <>
            <Loader2 size={18} className="spinning" />
            {t.registering}
          </>
        ) : isFull ? (
          t.registerWaitlist
        ) : (
          t.register
        )}
      </button>
    </form>
  );
}
