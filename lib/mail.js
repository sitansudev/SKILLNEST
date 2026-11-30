import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(to, link) {
  const subject = "Reset your SkillNest password";
  const text = `Use this link to choose a new password. It expires in 1 hour.\n\n${link}\n\nIf you did not request this, you can ignore this email.`;

  if (!process.env.SMTP_HOST) {
    // Development fallback: no SMTP configured, so print the link to the server console.
    console.info(`[mail] Password reset link for ${to}: ${link}`);
    return;
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
  });
  await transport.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
}
