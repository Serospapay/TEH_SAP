"use client";

import { useFormState, useFormStatus } from "react-dom";
import { loginAdmin, type LoginActionState } from "@/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-12 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
      <h1 className="text-center text-xl font-bold text-slate-900">
        Адмін-панель
      </h1>
      <p className="mt-2 text-center text-sm text-slate-600">
        Введіть пароль супер-адміна
      </p>
      <form action={formAction} className="mt-8 space-y-4">
        <div>
          <label
            htmlFor="admin-password"
            className="mb-1 block text-sm font-medium text-slate-800"
          >
            Пароль
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="min-h-12 w-full rounded-lg border border-gray-300 px-3 py-3 text-slate-900 shadow-sm transition focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-0"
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
