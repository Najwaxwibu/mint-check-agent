import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mint Check Agent — cek risiko token Solana",
  description: "Paste mint address Solana, dapat memo risiko Bahasa Indonesia dari data CoinGecko + Solana RPC.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
