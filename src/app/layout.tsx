import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";
import { IntroLoader } from "@/components/layout/intro-loader";
import { ScrollProgressBar } from "@/components/ui/motion-primitives";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "THEOREM — CSE Engineering Resources & Productivity Platform",
  description:
    "One platform. Everything an engineer needs to learn, practice and progress. 502 curated DSA problems across 9 phases, Core CS notes, interview preparation, and structured roadmaps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-black antialiased selection:bg-black selection:text-white">
        <AuthProvider>
          <SmoothScrollProvider>
            <IntroLoader />
            <ScrollProgressBar />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toaster
              position="bottom-right"
              toastOptions={{
                className:
                  "!rounded-xl !border !border-neutral-200 !bg-white !text-black !shadow-lg !text-[13px]",
              }}
            />
          </SmoothScrollProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
