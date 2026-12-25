import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { AnotarOrigen } from "@/components/origen";
import { SITIO } from "@/lib/seo";
import { SCRIPT_TEMA } from "@/lib/tema";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const DESCRIPCION =
  "App gratis para hacer presupuestos y mandarlos por WhatsApp, ordenar tu agenda de trabajos y saber quién te debe. Para independientes y pequeños negocios de Argentina.";

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: { default: "Laburo: app gratis para hacer presupuestos, agenda y cobros", template: "%s · Laburo" },
  description: DESCRIPCION,
  applicationName: "Laburo",
  keywords: [
    "app para hacer presupuestos",
    "presupuestos por WhatsApp",
    "app de presupuestos gratis",
    "modelo de presupuesto",
    "agenda de trabajos",
    "control de cobros",
    "app para independientes",
    "monotributistas",
    "Argentina",
  ],
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Laburo",
    url: "/",
    title: "Laburo: app gratis para hacer presupuestos, agenda y cobros",
    description: DESCRIPCION,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  // Para verificar el sitio en Google Search Console con la etiqueta HTML (variable GOOGLE_SITE_VERIFICATION en Vercel).
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  appleWebApp: { capable: true, title: "Laburo", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // El color de la barra del celular lo pone el script del tema (src/lib/tema.ts),
  // para que coincida con el tema elegido en la app y no solo con el del celular.
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${geist.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full font-sans">
        {children}
        {/* Cuenta visitas sin cookies (Vercel Web Analytics). Fuera de Vercel no hace nada. */}
        <Analytics />
        <Suspense>
          <AnotarOrigen />
        </Suspense>
        {/* Pone claro u oscuro antes de que se vea la página, para que no parpadee. */}
        <Script id="tema" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </body>
    </html>
  );
}
