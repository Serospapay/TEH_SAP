"use client";

import { useFormState, useFormStatus } from "react-dom";
import { loginAdmin, type LoginActionState } from "@/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-12 w-full items-center justify-center rounded-lg bg-brand-950 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-brand-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Перевірка…" : "Увійти"}
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useFormState<
    LoginActionState | undefined,
    FormData
  >(loginAdmin, undefined);

  const error =
    state && "ok" in state && state.ok === false ? state.error : null;

  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-lg sm:p-8">
      <h1 className="text-center text-xl font-bold text-stone-900">
        Адмін-панель
      </h1>
      <p className="mt-2 text-center text-sm text-stone-600">
        Введіть пароль супер-адміна
      </p>
      <form action={formAction} className="mt-8 space-y-4">
        <div>
          <label
            htmlFor="admin-password"
            className="mb-1 block text-sm font-medium text-stone-800"
          >
            Пароль
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="min-h-12 w-full rounded-lg border border-stone-300 px-3 py-3 text-stone-900 shadow-sm transition focus:border-brand-800 focus:outline-none focus:ring-2 focus:ring-brand-800 focus:ring-offset-0"
            placeholder="••••••••"
          />
        </div>
        {error ? (
          <div
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            {error}
          </div>
        ) : null}
        <SubmitButton />
      </form>
    </div>
  );
}
