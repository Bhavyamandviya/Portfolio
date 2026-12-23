import { JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

// components
import Header from "@/components/Header";
import ChatWidget from "@/components/ChatWidget";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrainsMono",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Bhavya Mandviya | AI Full-Stack Engineer",
  description:
    "Bhavya Mandviya: AI full-stack engineer building SaaS products, AI features and MVPs with React, Next.js, Node and .NET.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${jetbrainsMono.variable} ${inter.variable}`}>
        <Header />
          {children}
          <ChatWidget />
      </body>
    </html>
  );
}
