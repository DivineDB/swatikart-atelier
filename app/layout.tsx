import type { Metadata } from "next";
import { Cormorant_Garamond, Caveat, Jost } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-script",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SWATIKART · Site-Specific Murals & Kinetic Artworks | Dubai, UAE",
  description:
    "UAE-based art studio by Swati K designing and creating site-specific murals and custom kinetic Venetian louver artworks that transform blank walls into focal points.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${caveat.variable} ${jost.variable} dark scroll-smooth`}
    >
      <body className="bg-[#0e0d11] text-[#ece7df] font-sans antialiased selection:bg-[#dfc79b] selection:text-[#0e0d11]">
        {children}
      </body>
    </html>
  );
}
