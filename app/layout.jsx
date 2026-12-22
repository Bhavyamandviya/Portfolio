import { JetBrains_Mono, Roboto } from "next/font/google";
import "./globals.css";

// components
import Header from "@/components/Header";
import ChatBot from "./chatbot/page";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-jetbrainsMono",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["100", "300", "400", "500", "700", "900"],
  variable: "--font-roboto",
});

export const metadata = {
  title: "Bhavya Mandviya | AI Full-Stack Engineer",
  description:
    "Bhavya Mandviya: AI full-stack engineer building SaaS products, AI features and MVPs with React, Next.js, Node and .NET.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${jetbrainsMono.variable} ${roboto.variable}`}>
        <Header />
          {children}
          <ChatBot />
      </body>
    </html>
  );
}
