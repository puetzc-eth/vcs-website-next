import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { Link } from "@/i18n/navigation";
import { FileText, Calendar, Newspaper, Image, TrendingUp, Clock } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // TODO: Fetch real stats from database
  const stats = {
    pages: 12,
    events: 5,
    posts: 8,
    media: 45,
  };

  const recentActivity = [
    { type: "page", title: "Vorstand aktualisiert", time: "vor 2 Stunden" },
    { type: "event", title: "Fondue-Plausch erstellt", time: "vor 5 Stunden" },
    { type: "post", title: "Semesterstart News", time: "gestern" },
  ];

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1>Willkommen, {session?.user?.name?.split(" ")[0]}!</h1>
        <p className="text-muted">Hier ist eine Übersicht deines CMS.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <Link href="/dashboard/pages" className="stat-card">
          <div className="stat-icon">
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.pages}</span>
            <span className="stat-label">Seiten</span>
          </div>
        </Link>

        <Link href="/dashboard/events" className="stat-card">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.events}</span>
            <span className="stat-label">Events</span>
          </div>
        </Link>

        <Link href="/dashboard/posts" className="stat-card">
          <div className="stat-icon">
            <Newspaper size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.posts}</span>
            <span className="stat-label">News-Beiträge</span>
          </div>
        </Link>

        <Link href="/dashboard/media" className="stat-card">
          <div className="stat-icon">
            <Image size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.media}</span>
            <span className="stat-label">Medien</span>
          </div>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>
            <Clock size={20} />
            Letzte Aktivität
          </h2>
        </div>
        <div className="activity-list">
          {recentActivity.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {activity.type === "page" && <FileText size={16} />}
                {activity.type === "event" && <Calendar size={16} />}
                {activity.type === "post" && <Newspaper size={16} />}
              </div>
              <div className="activity-info">
                <span className="activity-title">{activity.title}</span>
                <span className="activity-time">{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>
            <TrendingUp size={20} />
            Schnellaktionen
          </h2>
        </div>
        <div className="quick-actions">
          <Link href="/dashboard/pages/new" className="quick-action-btn">
            <FileText size={18} />
            Neue Seite
          </Link>
          <Link href="/dashboard/events/new" className="quick-action-btn">
            <Calendar size={18} />
            Neues Event
          </Link>
          <Link href="/dashboard/posts/new" className="quick-action-btn">
            <Newspaper size={18} />
            Neuer Beitrag
          </Link>
        </div>
      </div>
    </div>
  );
}
