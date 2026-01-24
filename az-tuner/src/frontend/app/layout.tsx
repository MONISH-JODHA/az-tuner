import type { Metadata } from "next";
// import localFont from "next/font/local";
import "./globals.css";
import AuthProvider from "./components/AuthProvider";
import { Toaster } from 'react-hot-toast';

// Initialize scheduler on server startup
import '@/lib/init-server';

// const geistSans = localFont({
//   src: "./fonts/GeistVF.woff",
//   variable: "--font-geist-sans",
//   weight: "100 900",
// });
// const geistMono = localFont({
//   src: "./fonts/GeistMonoVF.woff",
//   variable: "--font-geist-mono",
//   weight: "100 900",
// });

export const metadata: Metadata = {
  title: "CloudKeeper Tuner - Azure Cloud Optimization",
  description: "Reduce your Azure cloud costs by up to 60% with AI-powered recommendations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <Toaster position="top-right" />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
