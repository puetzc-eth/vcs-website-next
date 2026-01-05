import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { Link } from "@/i18n/navigation";
import { Plus, Newspaper, Edit, Trash2, Eye, EyeOff, Star } from "lucide-react";

export default async function PostsListPage() {
  // TODO: Fetch from database
  const posts = [
    { 
      id: "1", 
      slug: "willkommen-fs25", 
      titleDe: "Willkommen im Frühjahrssemester 2025!", 
      published: true,
      featured: true,
      publishedAt: "2025-02-17",
      author: "Connor Pütz"
    },
    { 
      id: "2", 
      slug: "pruefungswoche-tipps", 
      titleDe: "Tipps für die Prüfungswoche", 
      published: true,
      featured: false,
      publishedAt: "2025-01-10",
      author: "Max Muster"
    },
    { 
      id: "3", 
      slug: "neuer-vorstand-2025", 
      titleDe: "Der neue Vorstand 2025", 
      published: false,
      featured: false,
      publishedAt: null,
      author: "Connor Pütz"
    },
  ];

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div>
          <h1>News-Beiträge</h1>
          <p className="text-muted">Verwalte Blog-Posts und Neuigkeiten.</p>
        </div>
        <Link href="/dashboard/posts/new" className="btn-primary">
          <Plus size={18} />
          Neuer Beitrag
        </Link>
      </div>

      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Titel</th>
              <th>Autor</th>
              <th>Veröffentlicht</th>
              <th>Status</th>
              <th>Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <div className="table-title">
                    <Newspaper size={16} />
                    {post.titleDe}
                    {post.featured && (
                      <Star size={14} style={{ color: "#f59e0b", fill: "#f59e0b" }} />
                    )}
                  </div>
                </td>
                <td>{post.author}</td>
                <td>
                  {post.publishedAt 
                    ? new Date(post.publishedAt).toLocaleDateString("de-CH")
                    : "—"
                  }
                </td>
                <td>
                  <span className={`status-badge ${post.published ? 'published' : 'draft'}`}>
                    {post.published ? (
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
                <td>
                  <div className="table-actions">
                    <Link href={`/dashboard/posts/${post.id}`} className="action-btn" title="Bearbeiten">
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
