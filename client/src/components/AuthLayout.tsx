
import type { ReactNode } from "react";
import { Layers } from "lucide-react";
import { Link } from "react-router-dom";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerLink: string;
}

const AuthLayout = ({
  children,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLink,
}: AuthLayoutProps) => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <Layers size={22} />
          </div>

          <span className="text-xl font-bold tracking-tight text-text-primary">
            DoneTogether
          </span>
        </Link>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-text-primary">
              {title}
            </h1>

            <p className="mt-2 text-sm text-text-secondary">
              {subtitle}
            </p>
          </div>

          {children}

          <p className="mt-6 text-center text-sm text-text-secondary">
            {footerText}{" "}
            <Link
              to={footerLink}
              className="font-semibold text-primary transition hover:text-primary-hover"
            >
              {footerLinkText}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default AuthLayout;
