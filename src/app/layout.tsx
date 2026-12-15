import type { Metadata } from "next";
import { Poppins, Quicksand } from "next/font/google";
import { ToasterLazy } from "@/components/ui/ToasterLazy";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  // Sem <link rel="preload">: as 7 fontes pré-carregadas competiam com o
  // HTML e o JS na rede e atrasavam o LCP em conexão móvel lenta (RNF01).
  // Medição antes/depois em docs/avaliacao/lighthouse-sprint1.md.
  preload: false,
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-quicksand",
  preload: false,
});

export const metadata: Metadata = {
  title: "Vitta",
  description: "Registro e monitoramento de glicemia",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-br">
      <body className={`${poppins.variable} ${quicksand.variable} antialiased`}>
        {children}
        <ToasterLazy position="top-center" />
      </body>
    </html>
  );
}
