import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { Link } from "@/i18n/navigation";
import { Upload, Image as ImageIcon, FileText, Trash2, Download, Search } from "lucide-react";

export default async function MediaListPage() {
  // TODO: Fetch from database
  const media = [
    { 
      id: "1", 
      filename: "vcs-logo.png",
      originalName: "VCS Logo",
      mimeType: "image/png",
      size: 45000,
      url: "/images/vcs-logo.png",
      createdAt: "2024-12-20"
    },
    { 
      id: "2", 
      filename: "fondue-plausch-2024.jpg",
      originalName: "Fondue Plausch 2024",
      mimeType: "image/jpeg",
      size: 2500000,
      url: "/images/fondue-plausch-2024.jpg",
      createdAt: "2024-12-15"
    },
    { 
      id: "3", 
      filename: "pruefungssammlung-template.pdf",
      originalName: "Prüfungssammlung Template",
      mimeType: "application/pdf",
      size: 150000,
      url: "/docs/template.pdf",
      createdAt: "2024-11-30"
    },
  ];

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isImage = (mimeType: string) => mimeType.startsWith("image/");

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div>
          <h1>Medien-Bibliothek</h1>
          <p className="text-muted">Verwalte Bilder und Dokumente.</p>
        </div>
        <button className="btn-primary">
          <Upload size={18} />
          Hochladen
        </button>
      </div>

      {/* Search & Filter */}
      <div className="media-toolbar">
        <div className="media-search">
          <Search size={18} />
          <input type="text" placeholder="Medien durchsuchen..." />
        </div>
      </div>

      {/* Media Grid */}
      <div className="media-grid">
        {media.map((item) => (
          <div key={item.id} className="media-card">
            <div className="media-preview">
              {isImage(item.mimeType) ? (
                <ImageIcon size={48} />
              ) : (
                <FileText size={48} />
              )}
            </div>
            <div className="media-info">
              <span className="media-name" title={item.originalName}>
                {item.originalName}
              </span>
              <span className="media-meta">
                {formatSize(item.size)} • {new Date(item.createdAt).toLocaleDateString("de-CH")}
              </span>
            </div>
            <div className="media-actions">
              <button className="action-btn" title="Herunterladen">
                <Download size={16} />
              </button>
              <button className="action-btn danger" title="Löschen">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
