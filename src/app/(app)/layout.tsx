import { auth } from "@/lib/auth/config";
import { Header } from "@/components/Header";
import { Navbar } from "@/components/Navbar";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  return (
    <>
      <Header></Header>
      {children}
      {/* Sprint 5 (U5): a navbar ficou mais alta com os rótulos; o espaçador
          garante que o fim da página não fique escondido atrás dela. */}
      <div aria-hidden className="h-24" />
      <Navbar role={session?.user.role ?? null}></Navbar>
    </>
  );
}
