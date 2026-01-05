"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Eye, EyeOff, Globe } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { RichTextEditor } from "@/components/rich-text-editor";

export default function NewPagePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"de" | "en">("de");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    slug: "",
    titleDe: "",
    titleEn: "",
    contentDe: "",
    contentEn: "",
    metaDescDe: "",
    metaDescEn: "",
    published: false,
    menuCategory: "",
    menuOrder: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        router.push("/dashboard/pages");
      } else {
        const error = await res.json();
        alert(error.message || "Fehler beim Speichern");
      }
    } catch (error) {
      console.error("Error saving page:", error);
      alert("Fehler beim Speichern");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleContentChange = (field: "contentDe" | "contentEn", value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div className="header-back">
          <Link href="/dashboard/pages" className="back-link">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Neue Seite</h1>
            <p className="text-muted">Erstelle eine neue statische Seite.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="editor-form">
        {/* Language Tabs */}
        <div className="language-tabs">
          <button
            type="button"
            className={`lang-tab ${activeTab === "de" ? "active" : ""}`}
            onClick={() => setActiveTab("de")}
          >
            <Globe size={16} />
            Deutsch
          </button>
          <button
            type="button"
            className={`lang-tab ${activeTab === "en" ? "active" : ""}`}
            onClick={() => setActiveTab("en")}
          >
            <Globe size={16} />
            English
          </button>
        </div>

        <div className="editor-layout">
          {/* Main Content Area */}
          <div className="editor-main">
            {/* German Content */}
            <div className={`lang-content ${activeTab === "de" ? "active" : ""}`}>
              <div className="form-group">
                <label htmlFor="titleDe">Titel (DE) *</label>
                <input
                  type="text"
                  id="titleDe"
                  name="titleDe"
                  value={formData.titleDe}
                  onChange={handleChange}
                  required
                  placeholder="Seitentitel auf Deutsch"
                />
              </div>

              <div className="form-group">
                <label>Inhalt (DE) *</label>
                <RichTextEditor
                  content={formData.contentDe}
                  onChange={(value) => handleContentChange("contentDe", value)}
                  placeholder="Seiteninhalt auf Deutsch..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="metaDescDe">Meta-Beschreibung (DE)</label>
                <textarea
                  id="metaDescDe"
                  name="metaDescDe"
                  value={formData.metaDescDe}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Kurze Beschreibung für Suchmaschinen..."
                />
              </div>
            </div>

            {/* English Content */}
            <div className={`lang-content ${activeTab === "en" ? "active" : ""}`}>
              <div className="form-group">
                <label htmlFor="titleEn">Title (EN)</label>
                <input
                  type="text"
                  id="titleEn"
                  name="titleEn"
                  value={formData.titleEn}
                  onChange={handleChange}
                  placeholder="Page title in English"
                />
              </div>

              <div className="form-group">
                <label>Content (EN)</label>
                <RichTextEditor
                  content={formData.contentEn}
                  onChange={(value) => handleContentChange("contentEn", value)}
                  placeholder="Page content in English..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="metaDescEn">Meta Description (EN)</label>
                <textarea
                  id="metaDescEn"
                  name="metaDescEn"
                  value={formData.metaDescEn}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Short description for search engines..."
                />
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="editor-sidebar">
            <div className="sidebar-card">
              <h3>Einstellungen</h3>

              <div className="form-group">
                <label htmlFor="slug">URL-Slug *</label>
                <div className="slug-input">
                  <span className="slug-prefix">/</span>
                  <input
                    type="text"
                    id="slug"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    placeholder="meine-seite"
                    pattern="[a-z0-9-]+"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="menuCategory">Menü-Kategorie</label>
                <select
                  id="menuCategory"
                  name="menuCategory"
                  value={formData.menuCategory}
                  onChange={handleChange}
                >
                  <option value="">Nicht im Menü</option>
                  <option value="dieVcs">Über die VCS</option>
                  <option value="events">Events</option>
                  <option value="hochschulpolitik">Hochschulpolitik</option>
                  <option value="exsikkator">Exsikkator</option>
                  <option value="bamk">BAMK</option>
                  <option value="karriere">Karriere</option>
                  <option value="erstiEcke">Ersti-Ecke</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="menuOrder">Menü-Reihenfolge</label>
                <input
                  type="number"
                  id="menuOrder"
                  name="menuOrder"
                  value={formData.menuOrder}
                  onChange={handleChange}
                  min={0}
                />
              </div>
            </div>

            <div className="sidebar-card">
              <h3>Status</h3>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="published"
                  checked={formData.published}
                  onChange={handleChange}
                />
                <span className="checkbox-text">
                  {formData.published ? (
                    <>
                      <Eye size={16} />
                      Veröffentlicht
                    </>
                  ) : (
                    <>
                      <EyeOff size={16} />
                      Entwurf
                    </>
                  )}
                </span>
              </label>
            </div>

            <div className="sidebar-actions">
              <button
                type="submit"
                className="btn-primary full-width"
                disabled={isSubmitting}
              >
                <Save size={18} />
                {isSubmitting ? "Speichern..." : "Speichern"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
