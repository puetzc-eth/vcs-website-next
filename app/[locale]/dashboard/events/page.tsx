import { Link } from "@/i18n/navigation";
import { Plus, Calendar, Edit, Trash2, Eye, EyeOff, MapPin, Clock, Users } from "lucide-react";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const categoryLabels: Record<string, string> = {
  PARTY: "Party",
  WORKSHOP: "Workshop",
  HOPO: "HoPo",
  CAREER: "Karriere",
  ERSTI: "Ersti",
  OTHER: "Sonstiges",
};

const categoryColors: Record<string, string> = {
  PARTY: "#e91e63",
  WORKSHOP: "#2196f3",
  HOPO: "#ff9800",
  CAREER: "#4caf50",
  ERSTI: "#9c27b0",
  OTHER: "#607d8b",
};

export default async function EventsListPage() {
  const events = await prisma.event.findMany({
    include: {
      author: { select: { name: true, username: true } },
      _count: { select: { registrations: true } },
    },
    orderBy: { startDate: "desc" },
  });

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div>
          <h1>Events</h1>
          <p className="text-muted">Verwalte Veranstaltungen und Events.</p>
        </div>
        <Link href="/dashboard/events/new" className="btn-primary">
          <Plus size={18} />
          Neues Event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="empty-state">
          <Calendar size={48} />
          <h3>Keine Events vorhanden</h3>
          <p>Erstelle dein erstes Event.</p>
          <Link href="/dashboard/events/new" className="btn-primary">
            <Plus size={18} />
            Event erstellen
          </Link>
        </div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Datum</th>
                <th>Ort</th>
                <th>Kategorie</th>
                <th>Anmeldungen</th>
                <th>Status</th>
                <th>Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <div className="table-title">
                      <Calendar size={16} />
                      <div>
                        <strong>{event.titleDe}</strong>
                        <small className="text-muted" style={{ display: "block" }}>
                          /{event.slug}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <Clock size={14} />
                      <div>
                        {new Date(event.startDate).toLocaleDateString("de-CH", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                        <small className="text-muted" style={{ display: "block" }}>
                          {new Date(event.startDate).toLocaleTimeString("de-CH", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    {event.location ? (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <MapPin size={14} />
                        {event.location}
                      </div>
                    ) : event.isOnline ? (
                      <span className="badge">🌐 Online</span>
                    ) : (
                      <span className="text-muted">–</span>
                    )}
                  </td>
                  <td>
                    <span 
                      className="badge"
                      style={{ 
                        background: categoryColors[event.category] + "20",
                        color: categoryColors[event.category],
                        border: `1px solid ${categoryColors[event.category]}40`,
                      }}
                    >
                      {categoryLabels[event.category]}
                    </span>
                  </td>
                  <td>
                    {event.requiresRegistration ? (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Users size={14} />
                        <span>
                          {event._count.registrations}
                          {event.maxParticipants && ` / ${event.maxParticipants}`}
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted">–</span>
                    )}
                  </td>
                  <td>
                    {event.published ? (
                      <span className="status-badge published">
                        <Eye size={14} />
                        Veröffentlicht
                      </span>
                    ) : (
                      <span className="status-badge draft">
                        <EyeOff size={14} />
                        Entwurf
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link 
                        href={`/dashboard/events/${event.id}`} 
                        className="btn-icon" 
                        title="Bearbeiten"
                      >
                        <Edit size={16} />
                      </Link>
                      {event.requiresRegistration && (
                        <Link 
                          href={`/dashboard/events/${event.id}/registrations`} 
                          className="btn-icon" 
                          title="Anmeldungen"
                        >
                          <Users size={16} />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
