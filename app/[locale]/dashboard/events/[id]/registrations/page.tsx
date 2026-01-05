"use client";

import { useState, useEffect, use } from "react";
import { useLocale } from "next-intl";
import { 
  ArrowLeft, 
  Users, 
  Download,
  Trash2,
  Mail,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { Link } from "@/i18n/navigation";

interface Registration {
  id: string;
  name: string;
  email: string;
  username: string | null;
  dietaryRestrictions: string | null;
  comments: string | null;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "WAITLIST";
  createdAt: string;
}

interface Event {
  id: string;
  titleDe: string;
  maxParticipants: number | null;
  _count: { registrations: number };
}

const statusLabels: Record<string, { label: string; color: string; icon: any }> = {
  PENDING: { label: "Ausstehend", color: "#ff9800", icon: AlertCircle },
  CONFIRMED: { label: "Bestätigt", color: "#4caf50", icon: CheckCircle },
  CANCELLED: { label: "Abgesagt", color: "#f44336", icon: XCircle },
  WAITLIST: { label: "Warteliste", color: "#2196f3", icon: Clock },
};

export default function EventRegistrationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const locale = useLocale();
  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [eventRes, regRes] = await Promise.all([
          fetch(`/api/events/${id}`),
          fetch(`/api/events/${id}/register`),
        ]);
        
        if (!eventRes.ok || !regRes.ok) throw new Error("Daten nicht gefunden");
        
        const eventData = await eventRes.json();
        const regData = await regRes.json();
        
        setEvent(eventData);
        setRegistrations(regData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Fehler beim Laden");
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleDelete = async (registrationId: string) => {
    if (!confirm("Anmeldung wirklich löschen?")) return;
    
    try {
      const response = await fetch(`/api/events/${id}/register?registrationId=${registrationId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Löschen fehlgeschlagen");
      
      setRegistrations(prev => prev.filter(r => r.id !== registrationId));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Fehler");
    }
  };

  const exportCSV = () => {
    const headers = ["Name", "Email", "VSETH Username", "Status", "Diät", "Kommentare", "Angemeldet am"];
    const rows = registrations.map(r => [
      r.name,
      r.email,
      r.username || "",
      statusLabels[r.status].label,
      r.dietaryRestrictions || "",
      r.comments || "",
      new Date(r.createdAt).toLocaleString("de-CH"),
    ]);
    
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anmeldungen-${event?.titleDe || id}.csv`;
    a.click();
  };

  if (isLoading) {
    return (
      <div className="dashboard-content" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <Loader2 size={32} className="spinning" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-content">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  const confirmed = registrations.filter(r => r.status === "CONFIRMED").length;
  const waitlist = registrations.filter(r => r.status === "WAITLIST").length;

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href={`/dashboard/events/${id}`} className="btn-secondary" style={{ padding: "0.5rem" }}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1>Anmeldungen</h1>
            <p className="text-muted">{event?.titleDe}</p>
          </div>
        </div>
        <button onClick={exportCSV} className="btn-secondary">
          <Download size={18} />
          CSV Export
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: "2rem" }}>
        <div className="stat-card">
          <div className="stat-value">{confirmed}</div>
          <div className="stat-label">Bestätigt</div>
          {event?.maxParticipants && (
            <small className="text-muted">von {event.maxParticipants} Plätzen</small>
          )}
        </div>
        <div className="stat-card">
          <div className="stat-value">{waitlist}</div>
          <div className="stat-label">Warteliste</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{registrations.length}</div>
          <div className="stat-label">Gesamt</div>
        </div>
      </div>

      {registrations.length === 0 ? (
        <div className="empty-state">
          <Users size={48} />
          <h3>Noch keine Anmeldungen</h3>
          <p>Sobald sich jemand anmeldet, erscheinen die Anmeldungen hier.</p>
        </div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Diät/Allergien</th>
                <th>Angemeldet</th>
                <th>Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg, index) => {
                const status = statusLabels[reg.status];
                const StatusIcon = status.icon;
                return (
                  <tr key={reg.id}>
                    <td>{index + 1}</td>
                    <td>
                      <div>
                        <strong>{reg.name}</strong>
                        {reg.username && (
                          <small className="text-muted" style={{ display: "block" }}>
                            @{reg.username}
                          </small>
                        )}
                      </div>
                    </td>
                    <td>
                      <a href={`mailto:${reg.email}`} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Mail size={14} />
                        {reg.email}
                      </a>
                    </td>
                    <td>
                      <span 
                        className="badge"
                        style={{ 
                          background: status.color + "20",
                          color: status.color,
                          border: `1px solid ${status.color}40`,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem",
                        }}
                      >
                        <StatusIcon size={14} />
                        {status.label}
                      </span>
                    </td>
                    <td>
                      {reg.dietaryRestrictions || <span className="text-muted">–</span>}
                    </td>
                    <td>
                      {new Date(reg.createdAt).toLocaleDateString("de-CH", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>
                      <button 
                        onClick={() => handleDelete(reg.id)}
                        className="btn-icon danger"
                        title="Löschen"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
