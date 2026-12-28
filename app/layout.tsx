import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { DailyLimitProvider } from "@/components/DailyLimitProvider";
import { FlyLayer } from "@/components/FlyLayer";
import { Splash } from "@/components/Splash";
import { DEFAULT_DAILY_LIMIT } from "@/lib/rules";
import { getDailyLimit } from "@/lib/settings";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "StickNstay: magnet stickers to style your space",
  description:
    "10 × 7 cm magnet stickers for your fridge, locker, cupboard or whiteboard. Ready-made, or personalized with your own photo. Made for IBS Mumbai batchmates. Cash on delivery.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#FFD45C",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The live per-student daily limit, for client components. Falls back to the default if settings cannot be read.
  const limit = await getDailyLimit().catch(() => DEFAULT_DAILY_LIMIT);
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        {/* Hides the splash before first paint if it already played this session (no flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("sns-splash-seen"))document.documentElement.setAttribute("data-sns-seen","")}catch(e){}`,
          }}
        />
        <Splash />
        <DailyLimitProvider limit={limit}>{children}</DailyLimitProvider>
        <FlyLayer />
      </body>
    </html>
  );
}
