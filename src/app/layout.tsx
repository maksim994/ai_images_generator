import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { BalanceProvider } from "@/contexts/BalanceContext";
import { SessionProvider } from "@/components/SessionProvider";
import { ContentPadding } from "@/components/ContentPadding";

export const metadata: Metadata = {
  title: "Nano Banana — Генератор изображений",
  description:
    "Создавайте изображения с помощью Nano Banana AI. История генераций хранится в облаке.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased min-h-screen bg-gray-50">
        <SessionProvider>
          <BalanceProvider>
            <Header />
            <ContentPadding>{children}</ContentPadding>
          </BalanceProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
