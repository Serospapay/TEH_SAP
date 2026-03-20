import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ToasterProvider } from "@/components/ToasterProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FixIT — ремонт техніки з прозорою ціною",
  description:
    "Онлайн-оцінка ремонту смартфонів та техніки: калькулятор, діагностика та заявка без прихованих платежів.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" className={inter.variable}>
      <body className={`${inter.className} flex min-h-screen flex-col font-sans`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <ToasterProvider />
      </body>
    </html>
  );
}
