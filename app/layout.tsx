import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Product Discovery",
  description: "Browse and discover products",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full antialiased", geistSans.variable, geistMono.variable, inter.variable, "font-sans")}
    >
      <body className="min-h-full flex flex-col">
        <TooltipProvider>
          <nav className="border-2  px-6 py-6 flex shadow-xl items-center gap-6">
            <Link href="/" className="font-semibold text-zinc-900 hover:text-zinc-600 transition-colors">
              Discover
            </Link>
            <Link href="/history" className="font-medium text-zinc-400 hover:text-zinc-600 transition-colors">
              History
            </Link>
          </nav>
          <main>
            {children}
          </main>
        </TooltipProvider>
      </body>
    </html>
  );
}