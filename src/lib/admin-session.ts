import { cookies } from "next/headers";

/** Ім'я HttpOnly-куки адмін-сесії */
export const ADMIN_COOKIE_NAME = "admin_token";

export async function assertAdminSession(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE_NAME)?.value;
  return Boolean(token && token === getExpectedSessionToken());
}

/**
 * Очікуване значення куки (спільний секрет сесії).
 * У продакшені задайте у .env унікальний `ADMIN_SESSION_TOKEN`.
 */
export function getExpectedSessionToken(): string {
  return (
    process.env.ADMIN_SESSION_TOKEN?.trim() ||
    "fixit-admin-dev-session-token-change-me"
  );
}

/**
 * Пароль входу в адмінку.
 * У production обов’язково задайте `ADMIN_PASSWORD` у змінних середовища.
 */
export function getAdminPassword(): string {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  if (process.env.NODE_ENV !== "production") {
    return "superadmin123";
  }
  return "";
}
