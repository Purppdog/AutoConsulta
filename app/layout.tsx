import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orientación Médica · Triage IA",
  description: "Asistente de triage médico preliminar. Orienta, no diagnostica.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
