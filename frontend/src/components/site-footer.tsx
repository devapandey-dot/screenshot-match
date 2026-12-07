import { Link } from "@tanstack/react-router";
import { ArrowUp, Facebook, Instagram, Youtube, Twitter, Mail, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { useLayout } from "@/hooks/use-api";
import type { MenuItem } from "@/types";

function footerHref(item: MenuItem): string {
  if (item.type === "custom-link" && item.url) return item.url;
  if (item.type === "category") return `/${item.label === "ट्रेंडिंग" ? "trending" : item.label === "अपराध" ? "apradh" : "trending"}`;
  return "/";
}

export function Footer() {
  const layout = useLayout();
  const footer = layout.data?.footer;

  return (
    <footer className="mt-12 border-t-4 border-primary bg-[#111] text-white">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" aria-label="जबलपुर ब्रेकिंग होम" className="inline-block">
              <Logo />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
              {footer?.aboutText ?? "जबलपुर शहर और आसपास की स्थानीय खबरें।"}
            </p>
            <div className="mt-4 flex gap-3">
              {footer?.social.facebook && (
                <a href={footer.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-primary">
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {footer?.social.instagram && (
                <a href={footer.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-primary">
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {footer?.social.youtube && (
                <a href={footer.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-primary">
                  <Youtube className="h-4 w-4" />
                </a>
              )}
              {footer?.social.x && (
                <a href={footer.social.x} target="_blank" rel="noopener noreferrer" aria-label="X" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-primary">
                  <Twitter className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
          {footer?.columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-3 font-display text-base font-bold">{column.title}</h3>
              <ul className="space-y-2">
                {column.links.filter((link) => link.isActive).map((link) => (
                  <li key={link.id}>
                    <Link to={footerHref(link)} className="text-sm text-white/70 hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/60 md:flex-row">
          <p>{footer?.copyright ?? "© जबलपुर ब्रेकिंग"}</p>
          <div className="flex items-center gap-4">
            {footer?.contact.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" /> {footer.contact.phone}
              </span>
            )}
            {footer?.contact.email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> {footer.contact.email}
              </span>
            )}
          </div>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-1 rounded border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            <ArrowUp className="h-3.5 w-3.5" /> ऊपर जाएँ
          </button>
        </div>
      </div>
    </footer>
  );
}
