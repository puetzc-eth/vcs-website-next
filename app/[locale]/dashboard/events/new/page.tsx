"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { 
  ArrowLeft, 
  Save, 
  Calendar, 
  MapPin, 
  Users, 
  Globe, 
  Clock,
  Image as ImageIcon 
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import RichTextEditor from "@/components/rich-text-editor";

const categories = [
  { value: "PARTY", label: "Party / Fest" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "HOPO", label: "Hochschulpolitik" },
  { value: "CAREER", label: "Karriere" },
  { value: "ERSTI", label: "Ersti-Event" },
  { value: "OTHER", label: "Sonstiges" },
];

export default function NewEventPage() {
  const router = useRouter();
  const locale = useLocale();
  const [activeTab, setActiveTab] = useState<"de" | "en">("de");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    slug: "",
    titleDe: "",
    titleEn: "",
    descriptionDe: "",
    descriptionEn: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    location: "",
    isOnline: false,
    requiresRegistration: false,
    maxParticipants: "",
    registrationDeadline: "",
    registrationUrl: "",
    imageUrl: "",
    category: "OTHER",
    published: false,
    featured: false,
  });

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[äÄ]/g, "ae")
      .replace(/[öÖ]/g, "oe")
      .replace(/[üÜ]/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleTitleChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      titleDe: value,
      slug: prev.slug || generateSlug(value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Validation
    if (!formData.titleDe.trim()) {
      setError("Bitte gib einen Titel ein");
      setIsSubmitting(false);
      return;
    }

    if (!formData.descriptionDe.trim() || formData.descriptionDe === "<p></p>") {
      setError("Bitte gib eine Beschreibung ein");
      setIsSubmitting(false);
      return;
    }

    if (!formData.startDate || !formData.startTime) {
      setError("Bitte gib Startdatum und -zeit ein");
      setIsSubmitting(false);
      return;
    }

    try {
      // Combine date and time
      const startDateTime = formData.startDate && formData.startTime
        ? `${formData.startDate}T${formData.startTime}:00`
        : formData.startDate;
      
      const endDateTime = formData.endDate && formData.endTime
        ? `${formData.endDate}T${formData.endTime}:00`
        : formData.endDate || null;

      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          startDate: startDateTime,
          endDate: endDateTime,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Fehler beim Speichern");
      }

      router.push(`/${locale}/dashboard/events`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/dashboard/events" className="btn-secondary" style={{ padding: "0.5rem" }}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Neues Event</h1>
            <p className="text-muted">Erstelle eine neue Veranstaltung.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message" style={{ 
          padding: "1rem", 
          background: "var(--error-bg)", 
          border: "1px solid var(--error-border)",
          borderRadius: "8px",
          marginBottom: "1.5rem",
          color: "var(--error-text)"
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="editor-layout">
          <div className="editor-main">
            {/* Language Tabs */}
            <div className="language-tabs">
              <button
                type="button"
                className={`language-tab ${activeTab === "de" ? "active" : ""}`}
                onClick={() => setActiveTab("de")}
              >
                🇩🇪 Deutsch
              </button>
              <button
                type="button"
                className={`language-tab ${activeTab === "en" ? "active" : ""}`}
                onClick={() => setActiveTab("en")}
              >
                🇬🇧 English
              </button>
            </div>

            {/* German Content */}
            <div style={{ display: activeTab === "de" ? "block" : "none" }}>
              <div className="form-group">
                <label htmlFor="titleDe">Titel (Deutsch) *</label>
                <input
                  type="text"
                  id="titleDe"
                  value={formData.titleDe}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="z.B. Fondue-Plausch 2025"
                  required
                />
              </div>
              <div className="form-group">
                <label>Beschreibung (Deutsch) *</label>
                <RichTextEditor
                  content={formData.descriptionDe}
                  onChange={(html) => setFormData(prev => ({ ...prev, descriptionDe: html }))}
                  placeholder="Beschreibe das Event..."
                />
              </div>
            </div>

            {/* English Content */}
            <div style={{ display: activeTab === "en" ? "block" : "none" }}>
              <div className="form-group">
                <label htmlFor="titleEn">Title (English)</label>
                <input
                  type="text"
                  id="titleEn"
                  value={formData.titleEn}
                  onChange={(e) => setFormData(prev => ({ ...prev, titleEn: e.target.value }))}
                  placeholder="e.g. Fondue Party 2025"
                />
              </div>
              <div className="form-group">
                <label>Description (English)</label>
                <RichTextEditor
                  content={formData.descriptionEn}
                  onChange={(html) => setFormData(prev => ({ ...prev, descriptionEn: html }))}
                  placeholder="Describe the event..."
                />
              </div>
            </div>

            {/* Date & Time */}
            <div className="form-section">
              <h3><Clock size={18} /> Datum & Zeit</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startDate">Startdatum *</label>
                  <input
                    type="date"
                    id="startDate"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="startTime">Startzeit *</label>
                  <input
                    type="time"
                    id="startTime"
                    value={formData.startTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="endDate">Enddatum</label>
                  <input
                    type="date"
                    id="endDate"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="endTime">Endzeit</label>
                  <input
                    type="time"
                    id="endTime"
                    value={formData.endTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="form-section">
              <h3><MapPin size={18} /> Ort</h3>
              <div className="form-group">
                <label htmlFor="location">Veranstaltungsort</label>
                <input
                  type="text"
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="z.B. ETH Hönggerberg, HCI G3"
                />
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.isOnline}
                    onChange={(e) => setFormData(prev => ({ ...prev, isOnline: e.target.checked }))}
                  />
                  <Globe size={16} />
                  Online-Event
                </label>
              </div>
            </div>

            {/* Registration */}
            <div className="form-section">
              <h3><Users size={18} /> Anmeldung</h3>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.requiresRegistration}
                    onChange={(e) => setFormData(prev => ({ ...prev, requiresRegistration: e.target.checked }))}
                  />
                  Anmeldung erforderlich
                </label>
              </div>
              
              {formData.requiresRegistration && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="maxParticipants">Max. Teilnehmer</label>
                      <input
                        type="number"
                        id="maxParticipants"
                        value={formData.maxParticipants}
                        onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: e.target.value }))}
                        placeholder="Unbegrenzt"
                        min="1"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="registrationDeadline">Anmeldefrist</label>
                      <input
                        type="datetime-local"
                        id="registrationDeadline"
                        value={formData.registrationDeadline}
                        onChange={(e) => setFormData(prev => ({ ...prev, registrationDeadline: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="registrationUrl">Externe Anmelde-URL (optional)</label>
                    <input
                      type="url"
                      id="registrationUrl"
                      value={formData.registrationUrl}
                      onChange={(e) => setFormData(prev => ({ ...prev, registrationUrl: e.target.value }))}
                      placeholder="https://..."
                    />
                    <small className="text-muted">Nur wenn extern (z.B. Google Forms) angemeldet wird</small>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="editor-sidebar">
            <div className="sidebar-section">
              <h3>Veröffentlichung</h3>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData(prev => ({ ...prev, published: e.target.checked }))}
                  />
                  Veröffentlicht
                </label>
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  />
                  ⭐ Featured
                </label>
              </div>
            </div>

            <div className="sidebar-section">
              <h3>Kategorie</h3>
              <div className="form-group">
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sidebar-section">
              <h3>URL-Slug</h3>
              <div className="form-group">
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="event-slug"
                  pattern="[a-z0-9-]+"
                />
                <small className="text-muted">/events/{formData.slug || "..."}</small>
              </div>
            </div>

            <div className="sidebar-section">
              <h3>Bild</h3>
              <div className="form-group">
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://..."
                />
                <small className="text-muted">Bild-URL für die Vorschau</small>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
              style={{ width: "100%", marginTop: "1rem" }}
            >
              <Save size={18} />
              {isSubmitting ? "Speichere..." : "Event speichern"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
