"use server";

/**
 * Вхід у адмінку: пароль змінної середовища `ADMIN_PASSWORD`
 * (див. `getAdminPassword()` у `@/lib/admin-session`).
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  getAdminPassword,
  getExpectedSessionToken,
} from "@/lib/admin-session";

const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 7;

export type LoginActionState = { ok: false; error: string };

export async function loginAdmin(
  _prevState: LoginActionState | undefined,
  formData: FormData
): Promise<LoginActionState> {
  const password = String(formData.get("password") ?? "").trim();
  if (!password) {
    return { ok: false, error: "Введіть пароль" };
  }

  if (password !== getAdminPassword()) {
    return { ok: false, error: "Невірний пароль" };
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE_NAME, getExpectedSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SEC,
    secure: process.env.NODE_ENV === "production",
  });

  redirect("/admin");
}

export async function logoutAdmin(): Promise<void> {
  const jar = await cookies();
  jar.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/admin/login");
}
