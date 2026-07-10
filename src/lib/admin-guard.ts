import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE, readSession } from "@/lib/auth";

async function sessionUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await readSession(token);
  if (!session) return null;
  return prisma.user.findUnique({ where: { id: session.uid } });
}

/** Authenticated user with the admin role (full access), or null. */
export async function currentAdmin() {
  const user = await sessionUser();
  return user && user.role === "admin" ? user : null;
}

/** Authenticated staff (admin OR editor) — may manage content, not settings/users. */
export async function currentStaff() {
  const user = await sessionUser();
  return user && (user.role === "admin" || user.role === "editor") ? user : null;
}

export async function requireAdmin() {
  const user = await currentAdmin();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireStaff() {
  const user = await currentStaff();
  if (!user) throw new Error("Unauthorized");
  return user;
}
