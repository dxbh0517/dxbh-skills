import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Rethink_Sans } from "next/font/google";
import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import { SearchButton, SearchPalette } from "@/components/search-palette";
import { ThemeToggle, themeScript } from "@/components/theme-toggle";
import { getSkills } from "@/lib/catalog";
import { buildSearchIndex } from "@/lib/search";
import { HUB_GITHUB, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const display = Rethink_Sans({ subsets: ["latin"], weight: ["700"], variable: "--font-rethink", display: "swap" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-plex", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: agent skills that hand off to each other`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Omar ElShazly", url: "https://www.elshazly.dev/" }],
  creator: "Omar ElShazly",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "/" },
  twitter: { card: "summary_large_image" },
};

const personJsonLd = {
  "@type": "Person",
  name: "Omar ElShazly",
  url: "https://www.elshazly.dev/",
  jobTitle: "Software Developer",
  description: "Software developer based in Canada and Egypt",
  homeLocation: [
    {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressCountry: "CA" },
    },
    {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressCountry: "EG" },
    },
  ],
  sameAs: [
    "https://github.com/dxbh0517",
    "https://www.linkedin.com/in/elshazlyomar",
    "https://moments.photos",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  author: personJsonLd,
  creator: personJsonLd,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e4e9eb" },
    { media: "(prefers-color-scheme: dark)", color: "#111a20" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const index = buildSearchIndex(getSkills());
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="me" href="https://www.elshazly.dev/" />
        <link rel="me" href="https://moments.photos" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="container">
            <Link href="/" className="wordmark" aria-label={`${SITE_NAME} home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="" width={28} height={28} />
              <span>dxbh skills</span>
            </Link>
            <nav aria-label="Main">
              <NavLinks className="nav-links" />
            </nav>
            <div className="nav-tools">
              <SearchButton />
              <ThemeToggle />
            </div>
          </div>
          <nav aria-label="Main, compact" className="mobile-nav">
            <NavLinks className="" />
          </nav>
        </header>
        <main id="main">
          {children}
        </main>
        <footer className="site-footer">
          <div className="container">
            <p>MIT licensed. Not affiliated with Anthropic, OpenAI, Cursor or T3 Code.</p>
            <ul>
              <li>
                <a href={HUB_GITHUB}>Source on GitHub</a>
              </li>
              <li>
                <Link href="/docs/conventions">Conventions</Link>
              </li>
              <li>
                <a href="/llms.txt">llms.txt</a>
              </li>
              <li>
                <a href="https://ui.dxbh.dev">dxbh ui</a>
              </li>
            </ul>
          </div>
        </footer>
        <SearchPalette items={index} />
      </body>
    </html>
  );
}
