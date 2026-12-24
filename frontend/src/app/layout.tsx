import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import './theme.css';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AuthProvider } from "@/context/AuthContext";
import { MswProvider } from "@/components/MswProvider";

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Badulla Pradeshiya Sabha | Service Management",
  description: "Integrated Service Management System for Badulla Pradeshiya Sabha",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <MswProvider>
          <AuthProvider>{children}</AuthProvider>
        </MswProvider>
        <ThemeToggle />
      </body>
    </html>
  );
}
