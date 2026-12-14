import nodemailer from "nodemailer";

type Mail = { to: string; subject: string; text: string; html: string };

/** Envia e-mail por SMTP (variáveis SMTP_* do .env). Sem SMTP configurado
 * (desenvolvimento local), só registra a mensagem no terminal do servidor —
 * assim o fluxo pode ser testado sem provedor de e-mail. */
export async function sendMail(mail: Mail): Promise<void> {
  const host = process.env.SMTP_HOST;
  if (!host) {
    console.info(
      `[email:dev] SMTP_HOST não configurado — e-mail não enviado.\nPara: ${mail.to}\nAssunto: ${mail.subject}\n\n${mail.text}`
    );
    return;
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
    ...mail,
  });
}
