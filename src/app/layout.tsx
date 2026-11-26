import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ThemeEngine } from "@/components/theme-engine";
import "./globals.css";

const display = Bodoni_Moda({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Luca Brasi International | Premium Men's Leather Shoes & Menswear",
    template: "%s | Luca Brasi International",
  },
  description:
    "Shop genuine men's leather shoes, cotton shirts, tailored blazers, vests and innerwear from Luca Brasi International. Pan-India delivery from Yamuna Nagar, Haryana.",
  openGraph: {
    title: "Luca Brasi International",
    description: "Quiet confidence, beautifully made. Shop genuine leather footwear and menswear.",
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07162f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(location.pathname.indexOf('/admin')===0)return;var t=localStorage.getItem('lbi-store-theme-v2')||'royal-blue-prestige';document.documentElement.dataset.theme=t}catch(e){}})();`,
          }}
        />
      </head>
      <body className={`${display.variable} ${sans.variable}`}>
        <Header />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
        <ThemeEngine />
      </body>
    </html>
  );
}
