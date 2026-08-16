import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.consultaabierta.es"),
  title: "Calculadora de gasto calórico y metabolismo | Consulta Abierta",
  description:
    "Estima tu gasto energético diario según tu metabolismo, pasos, actividad física, entrenamiento y objetivo.",
  openGraph: {
    title: "Calculadora de gasto calórico y metabolismo | Consulta Abierta",
    description:
      "Estima tu gasto energético diario según tu metabolismo, pasos, actividad física, entrenamiento y objetivo.",
    siteName: "Consulta Abierta por Dr. Urquiola",
    locale: "es_ES",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} antialiased`}>
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
