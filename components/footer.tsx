import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("footer");

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <span className="footer-logo-text">VCS</span>
        </div>

        <div className="footer-links">
          <Link href="/privacy" className="footer-link">
            {t("privacy")}
          </Link>
          <Link href="/imprint" className="footer-link">
            {t("imprint")}
          </Link>
        </div>

        <p className="footer-copyright">
          {t("copyright", { year: currentYear })}
        </p>
      </div>
    </footer>
  );
}
