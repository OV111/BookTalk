import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/ui/Navbar";
import PaymentFailedBanner from "@/components/ui/PaymentFailedBanner";
import { Toaster } from "@/components/ui/sonner";

const monaSans = localFont({
  src: "../node_modules/mona-sans/Mona-Sans.woff2",
  variable: "--font-mona-sans",
  weight: "200 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BookTalk",
  description:
    "Transform your books into interactive AI conversations. Upload PDF's and chat with your books using voice.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${monaSans.variable} relative font-sans h-full`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
          <Navbar />
          <PaymentFailedBanner />
          {children}
        </ClerkProvider>
        <Toaster />
      </body>
    </html>
  );
}
