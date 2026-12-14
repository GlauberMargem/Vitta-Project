import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";

export const metadata: Metadata = { title: "Política de Privacidade - Vitta" };

const SUPPORT_EMAIL = "glauberlima42@hotmail.com";

/** Texto da política de privacidade aceita no cadastro (LGPD). Só descreve
 * o que o sistema faz de fato — ao mudar coleta, compartilhamento ou
 * segurança, atualizar este texto junto. */
export default function PrivacidadePage() {
  return (
    <AuthCard wide>
      <article className="flex flex-col gap-4 text-sm leading-relaxed text-foreground">
        <h1 className="text-lg font-semibold">Política de Privacidade</h1>
        <p className="text-muted-foreground">
          O Vitta é um sistema acadêmico, desenvolvido como Trabalho de
          Conclusão de Curso (UniRios), para o registro e o monitoramento da
          glicose. Ele não substitui consulta, exame ou orientação médica.
        </p>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">1. Quais dados coletamos</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>De todos: nome, email, senha (guardada só como hash bcrypt) e perfil (paciente ou médico).</li>
            <li>Do paciente: data de nascimento, tipo de diabetes, medições de glicose, refeições e carboidratos, limites de alerta e, se enviada, foto de perfil.</li>
            <li>Do médico: CRM e especialidade.</li>
            <li>Mensagens do chat e anotações clínicas feitas pelo médico.</li>
            <li>No login com Google, recebemos apenas o nome e o email confirmado da conta Google.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">2. Para que usamos</h2>
          <p>
            Os dados são usados só para o funcionamento do sistema: mostrar
            o histórico, os gráficos e a estimativa de hemoglobina glicada,
            emitir alertas e relatórios e permitir o acompanhamento pelo
            médico vinculado. Os dados de saúde são tratados com base no seu
            consentimento (LGPD, art. 11, I). Não vendemos dados nem os
            usamos para publicidade.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">3. Com quem compartilhamos</h2>
          <p>
            Os dados do paciente só ficam visíveis para um médico depois que
            o próprio paciente usa o código de convite desse médico. O
            médico vê os registros, mas não pode alterá-los. O paciente pode
            desfazer o vínculo a qualquer momento no perfil, e a partir daí o
            médico perde o acesso. Não há busca livre de pacientes.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">4. Como protegemos</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Senhas guardadas só como hash (bcrypt), nunca em texto.</li>
            <li>Anotações clínicas e mensagens do chat criptografadas no banco (AES-256-GCM).</li>
            <li>Controle de acesso por perfil e por vínculo em todas as telas e ações.</li>
            <li>Link de redefinição de senha de uso único, válido por 1 hora.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">5. Seus direitos</h2>
          <p>
            Você pode corrigir seus dados no perfil e excluir registros de
            glicose e refeições no histórico. Para pedir acesso, cópia ou
            exclusão da conta e dos dados (LGPD, art. 18), escreva para{" "}
            <a className="underline underline-offset-2" href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>
            . Você pode retirar o consentimento a qualquer momento pelo mesmo
            contato, o que leva à exclusão da conta.
          </p>
        </section>

        <p className="pt-2 text-center">
          <Link href="/login" className="font-medium hover:underline">
            Voltar para o login
          </Link>
        </p>
      </article>
    </AuthCard>
  );
}
