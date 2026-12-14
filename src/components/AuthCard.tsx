import Image from "next/image";
import logoIcon from "@/assets/images/logo-vitta.svg";

/** Moldura das telas fora da área logada que não são login/cadastro
 * (recuperar e redefinir senha, política de privacidade) — mesmo fundo,
 * faixa diagonal e cartão da tela de login. */
export function AuthCard({
  children,
  wide = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-64 bg-[#c8e1ff]"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 55%, 0 100%)" }}
      />
      <div
        className={`relative z-10 w-full ${wide ? "max-w-2xl" : "max-w-sm"} rounded-lg bg-card p-8 shadow-lg`}
      >
        <div className="mb-6 flex flex-col items-center gap-1">
          <Image src={logoIcon} alt="" width={40} height={37} priority />
          <span className="font-heading text-2xl font-semibold text-foreground">
            vitta
          </span>
        </div>
        {children}
      </div>
    </main>
  );
}
