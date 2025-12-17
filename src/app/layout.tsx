import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import QueryProvider from "@/providers/QueryProvider";
import { SocketProvider } from "@/contexts/socket-context";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Best Online Shopping in Pakistan",
  description: " Electronics, Fashion, Home & More - Shop Now!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.variable}`}>
        <SocketProvider>
          <Toaster />
          <QueryProvider>
            {children}
          </QueryProvider>
        </SocketProvider>
      </body>
    </html>
  );
}
