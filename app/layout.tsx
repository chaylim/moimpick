import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoimPick",
  description: "친구들과 날짜, 시간, 장소를 빠르게 정하는 약속 투표 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
