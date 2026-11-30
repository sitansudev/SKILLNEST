"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/mail";
import { createResetToken } from "@/lib/tokens";
import { findValidResetToken } from "@/services/passwordReset";
import { fieldErrors, forgotSchema, resetSchema, signupSchema } from "@/lib/validators";

const plain = (formData) => Object.fromEntries(formData);

export async function signupAction(_prev, formData) {
  const parsed = signupSchema.safeParse(plain(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: "Check the highlighted fields." };

  const { name, email, password } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { ok: false, errors: { email: "An account with this email already exists." }, message: "Could not create account." };

  // New accounts are always STUDENT; admins are created through the seed script or the database.
  await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12), role: "STUDENT" } });
  redirect("/login?registered=1");
}

export async function forgotPasswordAction(_prev, formData) {
  const parsed = forgotSchema.safeParse(plain(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: "Enter a valid email address." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const { token, tokenHash, expiresAt } = createResetToken();
    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
      prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt } }),
    ]);
    const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    try {
      await sendPasswordResetEmail(user.email, `${base}/reset-password?token=${token}`);
    } catch (err) {
      console.error("Password reset email failed", err);
    }
  }
  // Same response whether or not the account exists.
  return { ok: true, errors: {}, message: "If an account exists for that email, a reset link is on its way." };
}

export async function resetPasswordAction(_prev, formData) {
  const parsed = resetSchema.safeParse(plain(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: "Check the highlighted fields." };

  const record = await findValidResetToken(parsed.data.token);
  if (!record) return { ok: false, errors: {}, message: "This reset link is invalid or has expired. Request a new one." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
    prisma.session.deleteMany({ where: { userId: record.userId } }),
  ]);
  redirect("/login?reset=1");
}
