import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { Calendar, MapPin, Clock, Users, Globe, ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import EventRegistrationForm from "@/components/event-registration-form";

export const dynamic = "force-dynamic";

const categoryLabels: Record<string, Record<string, string>> = {
  de: {
    PARTY: "Party",
    WORKSHOP: "Workshop",
    HOPO: "Hochschulpolitik",
    CAREER: "Karriere",
    ERSTI: "Ersti-Event",
    OTHER: "Sonstiges",
  },
  en: {
    PARTY: "Party",
    WORKSHOP: "Workshop",
    HOPO: "Student Politics",
    CAREER: "Career",
    ERSTI: "Freshers Event",
    OTHER: "Other",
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

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const locale = await getLocale();
  const t = await getTranslations("events");
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug, published: true },
    include: {
      _count: { select: { registrations: true } },
    },
  });

  if (!event) {
    notFound();
  }

  const title = locale === "en" && event.titleEn ? event.titleEn : event.titleDe;
  const description = locale === "en" && event.descriptionEn ? event.descriptionEn : event.descriptionDe;
  const startDate = new Date(event.startDate);
  const endDate = event.endDate ? new Date(event.endDate) : null;
  const spotsLeft = event.maxParticipants 
    ? event.maxParticipants - event._count.registrations 
    : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;
  const deadlinePassed = event.registrationDeadline && new Date() > event.registrationDeadline;

  return (
    <main className="event-detail-page">
      <div className="container">
        <Link href="/events" className="back-link">
          <ArrowLeft size={18} />
          {t("backToEvents")}
        </Link>

        <div className="event-detail-layout">
          <div className="event-main">
            {event.imageUrl && (
              <div className="event-hero-image">
                <img src={event.imageUrl} alt={title} />
              </div>
            )}

            <div className="event-header">
              <span 
                className="event-category"
                style={{ 
                  color: categoryColors[event.category],
                  background: categoryColors[event.category] + "15",
                }}
              >
                {categoryLabels[locale][event.category]}
              </span>
              <h1>{title}</h1>
            </div>

            <div 
              className="event-description prose"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          </div>

          <aside className="event-sidebar">
            {/* Date & Time Card */}
            <div className="info-card">
              <h3><Calendar size={18} /> {t("dateTime")}</h3>
              <div className="info-row">
                <strong>{startDate.toLocaleDateString(locale, { 
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}</strong>
              </div>
              <div className="info-row">
                <Clock size={16} />
                {startDate.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
                {endDate && (
                  <> – {endDate.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}</>
                )}
              </div>
              {endDate && startDate.toDateString() !== endDate.toDateString() && (
                <div className="info-row">
                  {t("until")} {endDate.toLocaleDateString(locale, { 
                    day: "numeric",
                    month: "long",
                  })}
                </div>
              )}
            </div>

            {/* Location Card */}
            <div className="info-card">
              <h3><MapPin size={18} /> {t("location")}</h3>
              {event.isOnline && (
                <div className="info-row">
                  <Globe size={16} />
                  {t("onlineEvent")}
                </div>
              )}
              {event.location && (
                <div className="info-row">{event.location}</div>
              )}
            </div>

            {/* Registration Card */}
            {event.requiresRegistration && (
              <div className="info-card registration-card">
                <h3><Users size={18} /> {t("registration")}</h3>
                
                {event.maxParticipants && (
                  <div className="info-row">
                    <div className="spots-bar">
                      <div 
                        className="spots-bar-fill"
                        style={{ 
                          width: `${Math.min((event._count.registrations / event.maxParticipants) * 100, 100)}%`,
                          background: isFull ? "#f44336" : "#4caf50",
                        }}
                      />
                    </div>
                    <span className="spots-text">
                      {event._count.registrations} / {event.maxParticipants} {t("participants")}
                    </span>
                  </div>
                )}

                {event.registrationDeadline && (
                  <div className="info-row deadline">
                    <Clock size={16} />
                    {t("deadline")}: {new Date(event.registrationDeadline).toLocaleDateString(locale, {
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                )}

                {deadlinePassed ? (
                  <div className="registration-closed">
                    {t("registrationClosed")}
                  </div>
                ) : event.registrationUrl ? (
                  <a 
                    href={event.registrationUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                  >
                    {t("registerExternal")}
                    <ExternalLink size={16} />
                  </a>
                ) : (
                  <EventRegistrationForm 
                    eventId={event.id}
                    isFull={isFull}
                    locale={locale}
                  />
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
