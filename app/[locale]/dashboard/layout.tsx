import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { hasRole, UserRole } from "@/lib/auth/roles";
import { Link } from "@/i18n/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  Calendar, 
  Newspaper, 
  Image, 
  Users,
  Settings,
  ChevronRight
} from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  const role = (session.user?.role as UserRole) ?? "guest";
  if (!hasRole(role, "editor")) {
    redirect("/");
  }

  const isAdmin = hasRole(role, "admin");

  const navItems = [
    { href: "/dashboard", label: "Übersicht", icon: LayoutDashboard },
    { href: "/dashboard/pages", label: "Seiten", icon: FileText },
    { href: "/dashboard/events", label: "Events", icon: Calendar },
    { href: "/dashboard/posts", label: "News", icon: Newspaper },
    { href: "/dashboard/media", label: "Medien", icon: Image },
  ];

  const adminItems = [
    { href: "/dashboard/users", label: "Benutzer", icon: Users },
    { href: "/dashboard/settings", label: "Einstellungen", icon: Settings },
  ];

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <Link href="/" className="sidebar-logo">
            <span>VCS</span>
          </Link>
          <span className="sidebar-badge">Dashboard</span>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <span className="sidebar-section-title">Inhalt</span>
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="sidebar-link">
                <item.icon size={18} />
                <span>{item.label}</span>
                <ChevronRight size={16} className="sidebar-arrow" />
              </Link>
            ))}
          </div>

          {isAdmin && (
            <div className="sidebar-section">
              <span className="sidebar-section-title">Administration</span>
              {adminItems.map((item) => (
                <Link key={item.href} href={item.href} className="sidebar-link">
                  <item.icon size={18} />
                  <span>{item.label}</span>
                  <ChevronRight size={16} className="sidebar-arrow" />
                </Link>
              ))}
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="sidebar-user-name">{session.user?.name}</span>
            <span className="sidebar-user-role">{role}</span>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        {children}
      </main>
    </div>
  );
}
