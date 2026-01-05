import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { Link } from "@/i18n/navigation";
import { Plus, FileText, Edit, Trash2, Eye, EyeOff } from "lucide-react";

export default async function PagesListPage() {
  const session = await getServerSession(authOptions);

  // TODO: Fetch from database
  const pages = [
    { id: "1", slug: "vorstand", titleDe: "Vorstand", published: true, updatedAt: "2024-12-28" },
    { id: "2", slug: "die-vcs", titleDe: "Über die VCS", published: true, updatedAt: "2024-12-27" },
    { id: "3", slug: "rechtssammlung", titleDe: "Rechtssammlung", published: false, updatedAt: "2024-12-25" },
    { id: "4", slug: "verhaltenskodex", titleDe: "Verhaltenskodex", published: true, updatedAt: "2024-12-20" },
  ];

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div>
          <h1>Seiten</h1>
          <p className="text-muted">Verwalte die statischen Seiten der Website.</p>
        </div>
        <Link href="/dashboard/pages/new" className="btn-primary">
          <Plus size={18} />
          Neue Seite
        </Link>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Titel</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Aktualisiert</th>
              <th>Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((page) => (
              <tr key={page.id}>
                <td>
                  <div className="table-title">
                    <FileText size={16} />
                    {page.titleDe}
                  </div>
                </td>
                <td>
                  <code className="table-slug">/{page.slug}</code>
                </td>
                <td>
                  <span className={`status-badge ${page.published ? 'published' : 'draft'}`}>
                    {page.published ? (
                      <>
                        <Eye size={14} />
                        Veröffentlicht
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} />
                        Entwurf
                      </>
                    )}
                  </span>
                </td>
                <td>{new Date(page.updatedAt).toLocaleDateString("de-CH")}</td>
                <td>
                  <div className="table-actions">
                    <Link href={`/dashboard/pages/${page.id}`} className="action-btn" title="Bearbeiten">
                      <Edit size={16} />
                    </Link>
                    <button className="action-btn danger" title="Löschen">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
