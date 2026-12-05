import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Quillmark - Markdown Editor & Document Workspace",
  description:
    "A calm, editorial Markdown editor and local-first document workspace.",
  openGraph: {
    title: "Quillmark - Markdown Editor & Document Workspace",
    description:
      "A calm, editorial Markdown editor and local-first document workspace.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Quillmark - Markdown Editor & Document Workspace",
    description:
      "A calm, editorial Markdown editor and local-first document workspace.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-light-surface-variant selection:text-light-on-surface"
      >
        {children}
      </body>
    </html>
  );
}
