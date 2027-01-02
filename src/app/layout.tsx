import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: "THEOREM — CSE Engineering Resources & Productivity Platform", template: "%s | THEOREM" },
  description:
    "One platform. Everything an engineer needs to learn, practice and progress. Curated DSA problems across 9 phases, Core CS notes, interview preparation, and structured roadmaps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theorem_theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}` }} />
      </head>
      <body className="min-h-screen flex flex-col bg-white dark:bg-[#050505] text-black dark:text-white antialiased selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
        <ThemeProvider>
          <AuthProvider>
              <IntroLoader />
              <ScrollProgressBar />
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  className:
                    "!rounded-xl !border !border-neutral-200 dark:!border-white/15 !bg-white dark:!bg-[#111] !text-black dark:!text-white !shadow-lg !text-[13px]",
                }}
              />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
