import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Users, Calendar, BookOpen, HeartHandshake } from "lucide-react";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  
  return <HomePageContent />;
}

function HomePageContent() {
  const t = useTranslations("home");

  const features = [
    {
      icon: Users,
      title: t("features.networking.title"),
      description: t("features.networking.description"),
    },
    {
      icon: Calendar,
      title: t("features.events.title"),
      description: t("features.events.description"),
    },
    {
      icon: BookOpen,
      title: t("features.resources.title"),
      description: t("features.resources.description"),
    },
    {
      icon: HeartHandshake,
      title: t("features.support.title"),
      description: t("features.support.description"),
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">{t("hero.title")}</h1>
          <p className="hero-subtitle">{t("hero.subtitle")}</p>
          <p className="hero-description">{t("hero.description")}</p>
          <div className="hero-cta">
            <button className="btn btn-primary">{t("hero.ctaPrimary")}</button>
            <button className="btn btn-secondary">{t("hero.ctaSecondary")}</button>
          </div>
        </div>
        <div className="hero-decoration">
          <div className="molecule-animation">
            <div className="atom atom-1"></div>
            <div className="atom atom-2"></div>
            <div className="atom atom-3"></div>
            <div className="bond bond-1"></div>
            <div className="bond bond-2"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">{t("features.title")}</h2>
        <div className="features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  <Icon size={32} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* News Section Placeholder */}
      <section className="news-section">
        <h2 className="section-title">{t("news.title")}</h2>
        <div className="news-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="news-card">
              <div className="news-card-image"></div>
              <div className="news-card-content">
                <h3 className="news-card-title">News Item {i}</h3>
                <p className="news-card-excerpt">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                </p>
                <button className="news-read-more">{t("news.readMore")}</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
