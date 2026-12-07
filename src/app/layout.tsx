import type { Metadata, Viewport } from "next";
import Script from "next/script";
import {
  Montserrat,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import { SITE } from "@/data/site";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans-ui",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-ui",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#080807",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.baseUrl),
  title: {
    default: "Elevate at DVT — Private Luxury Hangar at Deer Valley Airport",
    template: "%s | Elevate at DVT",
  },
  description:
    "The premier luxury hangar at Deer Valley Airport (KDVT) in Phoenix, AZ 85027. Discreet private aviation, priority runway access, and competitive Jet-A fuel.",
  authors: [{ name: SITE.name }],
  robots: SITE.isDemoMode
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
  icons: {
    icon: [
      { url: "/assets/favicon.ico", sizes: "any" },
      { url: "/assets/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: "/assets/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE.name,
    title: "Elevate at DVT — Personalized aviation, in absolute privacy",
    description:
      "Private luxury hangar membership at Deer Valley Airport. Priority access, discreet arrivals, white-glove service.",
    url: "/",
    images: [
      {
        url: "/assets/exterior-facade.jpg",
        width: 1200,
        height: 1600,
        alt: "Elevate at DVT private hangar exterior at Deer Valley Airport",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elevate at DVT — Private Luxury Hangar at KDVT",
    description:
      "Private luxury hangar at Deer Valley Airport with priority runway access and full-service handling.",
    images: ["/assets/exterior-facade.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#080807] text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-[#d4a24c] focus:text-[#080807] focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest"
        >
          Skip to content
        </a>
        {children}
        {!SITE.isDemoMode && SITE.gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}`}
              strategy="afterInteractive"
            />
            <Script id="elevate-ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${SITE.gaId}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
