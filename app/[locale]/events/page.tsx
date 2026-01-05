import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/lib/db";
import { Calendar, MapPin, Clock, Users, ChevronLeft, ChevronRight, Globe } from "lucide-react";

export const dynamic = "force-dynamic";

const categoryLabels: Record<string, Record<string, string>> = {
  de: {
    PARTY: "Party",
    WORKSHOP: "Workshop",
    HOPO: "Hochschulpolitik",
    CAREER: "Karriere",
    ERSTI: "Ersti-Event",
    OTHER: "Sonstiges",
    ALL: "Alle",
  },
  en: {
    PARTY: "Party",
    WORKSHOP: "Workshop",
    HOPO: "Student Politics",
    CAREER: "Career",
    ERSTI: "Freshers Event",
    OTHER: "Other",
    ALL: "All",
  },
};

const categoryColors: Record<string, string> = {
  PARTY: "#e91e63",
  WORKSHOP: "#2196f3",
  HOPO: "#ff9800",
  CAREER: "#4caf50",
  ERSTI: "#9c27b0",
  OTHER: "#607d8b",
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; view?: string }>;
}) {
  const locale = await getLocale();
  const t = await getTranslations("events");
  const params = await searchParams;
  const selectedCategory = params.category || "ALL";
  const view = params.view || "list";

  const where: any = {
    published: true,
    startDate: { gte: new Date() },
  };

  if (selectedCategory !== "ALL") {
    where.category = selectedCategory;
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      _count: { select: { registrations: true } },
    },
    orderBy: { startDate: "asc" },
  });

  // Group events by month for calendar view
  const eventsByMonth: Record<string, typeof events> = {};
  events.forEach(event => {
    const monthKey = new Date(event.startDate).toLocaleDateString(locale, { year: "numeric", month: "long" });
    if (!eventsByMonth[monthKey]) eventsByMonth[monthKey] = [];
    eventsByMonth[monthKey].push(event);
  });

  return (
    <main className="events-page">
      <div className="container">
        <div className="page-header">
          <h1>{t("title")}</h1>
          <p className="lead">{t("subtitle")}</p>
        </div>

        {/* Filter Bar */}
        <div className="events-filter">
          <div className="category-filters">
            {Object.keys(categoryLabels[locale]).map(cat => (
              <Link
                key={cat}
                href={`/events${cat === "ALL" ? "" : `?category=${cat}`}`}
                className={`category-chip ${selectedCategory === cat ? "active" : ""}`}
                style={selectedCategory === cat && cat !== "ALL" ? { 
                  background: categoryColors[cat] + "20",
                  borderColor: categoryColors[cat],
                  color: categoryColors[cat],
                } : {}}
              >
                {categoryLabels[locale][cat]}
              </Link>
            ))}
          </div>
        </div>

        {events.length === 0 ? (
          <div className="empty-state" style={{ textAlign: "center", padding: "4rem 2rem" }}>
            <Calendar size={64} strokeWidth={1} />
            <h3>{t("noEvents")}</h3>
            <p>{t("noEventsDescription")}</p>
          </div>
        ) : (
          <div className="events-list">
            {Object.entries(eventsByMonth).map(([month, monthEvents]) => (
              <div key={month} className="events-month-group">
                <h2 className="month-header">{month}</h2>
                <div className="events-grid">
                  {monthEvents.map(event => {
                    const title = locale === "en" && event.titleEn ? event.titleEn : event.titleDe;
                    const startDate = new Date(event.startDate);
                    const spotsLeft = event.maxParticipants 
                      ? event.maxParticipants - event._count.registrations 
                      : null;
                    
                    return (
                      <Link 
                        key={event.id} 
                        href={`/events/${event.slug}`}
                        className="event-card"
                      >
                        {event.imageUrl && (
                          <div className="event-image">
                            <img src={event.imageUrl} alt={title} />
                          </div>
                        )}
                        <div className="event-content">
                          <div className="event-date">
                            <span className="date-day">{startDate.getDate()}</span>
                            <span className="date-month">
                              {startDate.toLocaleDateString(locale, { month: "short" })}
                            </span>
                          </div>
                          <div className="event-details">
                            <span 
                              className="event-category"
                              style={{ 
                                color: categoryColors[event.category],
                                background: categoryColors[event.category] + "15",
                              }}
                            >
                              {categoryLabels[locale][event.category]}
                            </span>
                            <h3 className="event-title">{title}</h3>
                            <div className="event-meta">
                              <span>
                                <Clock size={14} />
                                {startDate.toLocaleTimeString(locale, { 
                                  hour: "2-digit", 
                                  minute: "2-digit" 
                                })}
                              </span>
                              {event.location && (
                                <span>
                                  <MapPin size={14} />
                                  {event.location}
                                </span>
                              )}
                              {event.isOnline && (
                                <span>
                                  <Globe size={14} />
                                  Online
                                </span>
                              )}
                            </div>
                            {event.requiresRegistration && (
                              <div className="event-registration-info">
                                {spotsLeft !== null ? (
                                  spotsLeft > 0 ? (
                                    <span className="spots-available">
                                      <Users size={14} />
                                      {spotsLeft} {t("spotsLeft")}
                                    </span>
                                  ) : (
                                    <span className="spots-full">
                                      <Users size={14} />
                                      {t("full")}
                                    </span>
                                  )
                                ) : (
                                  <span className="registration-open">
                                    <Users size={14} />
                                    {t("registrationOpen")}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
