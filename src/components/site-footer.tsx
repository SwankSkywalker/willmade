import { siteConfig } from "@/config/site";

const SOCIAL = [
  { href: siteConfig.links.radio, label: "SoundCloud" },
  { href: siteConfig.links.github, label: "GitHub" },
  { href: siteConfig.links.twitter, label: "X" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="container flex max-w-screen-2xl flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{siteConfig.description}</p>
        <nav aria-label="Social">
          <ul className="flex gap-6">
            {SOCIAL.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="inline-block min-w-6 py-2 text-center text-sm font-semibold underline-offset-4 hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
