import Link from "next/link";
import { Mail, Zap } from "lucide-react";
import { footerNav, siteConfig, marketplaceList } from "@/config/site";
import { getSettings } from "@/lib/repo";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { InstallButton } from "@/components/pwa/install-button";

const DEFAULT_DISCLOSURE =
  "Gerai Kelistrikan tidak menjual produk secara langsung. Semua tautan pembelian diarahkan ke marketplace mitra (Shopee, TikTok Shop, Tokopedia, Bukalapak). Kami dapat memperoleh komisi dari pembelian yang memenuhi syarat, tanpa biaya tambahan untuk Anda.";

export async function Footer() {
  const s = await getSettings().catch(() => ({}) as Record<string, string>);
  const description = s.footer_description || siteConfig.description;
  const disclosure = s.footer_disclosure || DEFAULT_DISCLOSURE;
  const email = s.footer_email || siteConfig.contactEmail;
  const copyright = s.footer_copyright || "Dibuat untuk teknisi & pemilik rumah Indonesia ⚡";
  const socials = [
    { label: "YouTube", url: s.social_youtube || siteConfig.social.youtube },
    { label: "TikTok", url: s.social_tiktok || siteConfig.social.tiktok },
    { label: "Instagram", url: s.social_instagram || siteConfig.social.instagram },
    { label: "Shopee", url: s.social_shopee || siteConfig.social.shopee },
  ].filter((x) => x.url);

  return (
    <footer className="mt-20 border-t border-border bg-card/40">
      <div className="container-page py-12">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-white">
                <Zap className="h-5 w-5" fill="currentColor" />
              </span>
              <span className="text-base font-extrabold tracking-tight">
                Gerai<span className="text-primary">Kelistrikan</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">{description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {marketplaceList.map((m) => (
                <span
                  key={m.id}
                  className={`rounded-md border border-border px-2 py-1 text-xs font-semibold ${m.textClass}`}
                >
                  {m.name}
                </span>
              ))}
            </div>
            {socials.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                {socials.map((x) => (
                  <a
                    key={x.label}
                    href={x.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {x.label}
                  </a>
                ))}
              </div>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <Mail className="h-4 w-4" /> {email}
              </a>
            )}
            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold">Dapatkan info promo & harga terbaik</p>
              <NewsletterForm />
            </div>
            <InstallButton className="mt-5" />
          </div>

          {footerNav.map((col) => (
            <div key={col.title}>
              <h4 className="mb-3 text-sm font-semibold">{col.title}</h4>
              <ul className="space-y-2">
                {col.items.map((item) => (
                  <li key={item.title}>
                    <Link
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-lg border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
          <strong className="text-foreground">Disclosure Afiliasi:</strong> {disclosure}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Hak cipta dilindungi.
          </p>
          <p>{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
