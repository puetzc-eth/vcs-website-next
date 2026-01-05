import "@/app/globals.css";

export const metadata = {
  title: "VCS - Anmelden",
  description: "Anmelden bei VCS",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <div className="auth-layout">
          {children}
        </div>
      </body>
    </html>
  );
}
