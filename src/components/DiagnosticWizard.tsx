"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, Stethoscope } from "lucide-react";
import { CheckoutForm } from "@/components/CheckoutForm";
import { RepairServicePriceBreakdown } from "@/components/RepairServicePriceBreakdown";
import {
  getInitialQuestion,
  getQuestionById,
  getServiceResult,
} from "@/actions/diagnostic";
import type {
  DiagnosticAnswerDto,
  DiagnosticQuestionDto,
  RepairServiceResultDto,
} from "@/types/diagnostic";

function classifyAnswer(
  answer: DiagnosticAnswerDto
): "next" | "service" | "dead" {
  const hasNext = Boolean(answer.nextQuestionId);
  const hasService = Boolean(answer.repairServiceId);
  if (hasNext && !hasService) return "next";
  if (!hasNext && hasService) return "service";
  return "dead";
}

export function DiagnosticWizard() {
  const [stack, setStack] = useState<DiagnosticQuestionDto[]>([]);
  const [finalService, setFinalService] =
    useState<RepairServiceResultDto | null>(null);
  /** Контекст гілки дерева (коли задано у відповіді) */
  const [pathOutcomeNote, setPathOutcomeNote] = useState<string | null>(null);
  const [deadEnd, setDeadEnd] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const currentQuestion = stack.length > 0 ? stack[stack.length - 1] : null;

  const resetWizard = useCallback(async () => {
    setFinalService(null);
    setPathOutcomeNote(null);
    setDeadEnd(false);
    setIsLoading(true);
    try {
      const res = await getInitialQuestion();
      if (!res.ok) {
        toast.error(res.message);
        setStack([]);
        return;
      }
      setStack([res.data]);
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Не вдалося завантажити діагностику."
      );
      setStack([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const res = await getInitialQuestion();
        if (cancelled) return;
        if (!res.ok) {
          toast.error(res.message);
          setStack([]);
          return;
        }
        setStack([res.data]);
      } catch (e) {
        if (cancelled) return;
        toast.error(
          e instanceof Error ? e.message : "Не вдалося завантажити діагностику."
        );
        setStack([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAnswer = useCallback(
    async (answer: DiagnosticAnswerDto) => {
      const kind = classifyAnswer(answer);
      if (kind === "dead") {
        setDeadEnd(true);
        return;
      }
      if (kind === "service" && answer.repairServiceId) {
        setIsLoading(true);
        try {
          const note =
            typeof answer.outcomeNote === "string" &&
            answer.outcomeNote.trim() !== ""
              ? answer.outcomeNote.trim()
              : null;
          setPathOutcomeNote(note);
          const res = await getServiceResult(answer.repairServiceId);
          if (!res.ok) {
            toast.error(res.message);
            return;
          }
          setFinalService(res.data);
        } catch (e) {
          toast.error(
            e instanceof Error ? e.message : "Помилка завантаження послуги."
          );
        } finally {
          setIsLoading(false);
        }
        return;
      }
      if (kind === "next" && answer.nextQuestionId) {
        setIsLoading(true);
        try {
          const res = await getQuestionById(answer.nextQuestionId);
          if (!res.ok) {
            toast.error(res.message);
            return;
          }
          setStack((prev) => [...prev, res.data]);
          setDeadEnd(false);
        } catch (e) {
          toast.error(
            e instanceof Error ? e.message : "Помилка завантаження питання."
          );
        } finally {
          setIsLoading(false);
        }
      }
    },
    []
  );

  const goBack = useCallback(() => {
    if (finalService) {
      setFinalService(null);
      setPathOutcomeNote(null);
      return;
    }
    if (deadEnd) {
      setDeadEnd(false);
      return;
    }
    if (stack.length > 1) {
      setStack((s) => s.slice(0, -1));
    }
  }, [finalService, deadEnd, stack.length]);

  const handleCheckoutCancel = useCallback(() => {
    setFinalService(null);
    setPathOutcomeNote(null);
  }, []);

  const canGoBack =
    Boolean(finalService) || deadEnd || stack.length > 1;

  return (
    <section className="w-full max-w-2xl" aria-labelledby="diag-heading">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-600/25">
          <Stethoscope className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2
            id="diag-heading"
            className="text-lg font-semibold tracking-tight text-stone-900 sm:text-xl"
          >
            Онлайн-діагностика
          </h2>
          <p className="text-sm text-stone-500">
            Відповідайте на питання — підберемо послугу з прайсу та покажемо, з чого
            складається вартість
          </p>
        </div>
      </div>

      {isLoading && stack.length === 0 && (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-stone-200 bg-stone-50/60">
          <Loader2
            className="h-9 w-9 animate-spin text-brand-800/70"
            aria-label="Завантаження"
          />
          <p className="text-sm text-stone-600">Завантажуємо перше питання…</p>
        </div>
      )}

      {!isLoading && stack.length === 0 && (
        <p className="text-center text-sm text-stone-600">
          Немає даних для діагностики.
        </p>
      )}

      {currentQuestion && !finalService && (
        <div
          key={currentQuestion.id}
          className="animate-fade-in transition-opacity duration-300 ease-out"
        >
          {canGoBack && (
            <div className="mb-4">
              <button
                type="button"
                onClick={goBack}
                disabled={isLoading}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 active:bg-stone-100"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Назад
              </button>
            </div>
          )}

          <h3 className="text-lg font-semibold leading-snug text-stone-900 sm:text-xl">
            {currentQuestion.questionText}
          </h3>
          {currentQuestion.questionHint ? (
            <p className="mt-3 rounded-xl border border-stone-100 bg-stone-50/90 px-4 py-3 text-sm leading-relaxed text-stone-700">
              {currentQuestion.questionHint}
            </p>
          ) : null}

          {deadEnd && (
            <div
              className="mt-6 rounded-xl border border-stone-200 bg-stone-50 px-4 py-4 text-sm leading-relaxed text-stone-800"
              role="status"
            >
              <p className="font-medium">На жаль, нам потрібна детальніша діагностика.</p>
              <p className="mt-2">
                Залиште заявку на дзвінок майстра — ми уточнимо симптоми та
                запропонуємо варіанти ремонту.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeadEnd(false);
                }}
                className="mt-4 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2"
              >
                Обрати іншу відповідь
              </button>
            </div>
          )}

          {!deadEnd && (
            <div className="relative mt-6">
              {isLoading && (
                <div
                  className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[1px]"
                  aria-busy="true"
                  aria-live="polite"
                >
                  <Loader2 className="h-8 w-8 animate-spin text-brand-900" />
                </div>
              )}
              <ul className="flex flex-col gap-3">
                {currentQuestion.answers.map((answer, idx) => (
                  <li key={`${currentQuestion.id}-${idx}`}>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => handleAnswer(answer)}
                      className="flex w-full flex-col items-stretch rounded-xl border border-stone-200 bg-white px-4 py-3.5 text-left text-base font-medium leading-snug text-stone-900 shadow-sm transition hover:border-brand-200 hover:bg-brand-50/50 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]"
                    >
                      <span>{answer.label}</span>
                      {answer.hint ? (
                        <span className="mt-1 text-xs font-normal leading-snug text-stone-500">
                          {answer.hint}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {finalService && (
        <div className="animate-fade-in transition-opacity duration-300">
          <div className="mb-4">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-700 transition hover:border-stone-300 hover:bg-stone-50/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 active:bg-stone-100"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Назад до питань
            </button>
          </div>

          {pathOutcomeNote ? (
            <div className="mb-5 rounded-2xl border border-brand-200/90 bg-gradient-to-br from-brand-50/95 to-white px-5 py-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-900">
                Висновок за вашою гілкою відповідей
              </p>
              <p className="mt-2 text-sm leading-relaxed text-stone-800">
                {pathOutcomeNote}
              </p>
            </div>
          ) : (
            <p className="mb-5 text-sm font-medium text-stone-800">
              Підібрано послугу з прайсу для обраного сценарію. Нижче — детальний
              розклад вартості та обмеження.
            </p>
          )}

          <RepairServicePriceBreakdown
            serviceName={finalService.name}
            priceUah={finalService.priceUah}
            durationMinutes={finalService.durationMinutes}
            contextLabel={`Модель (орієнтир): ${finalService.deviceModelName}`}
            clientSummary={finalService.clientSummary}
            scopeBullets={finalService.scopeBullets}
            priceLineItems={finalService.priceLineItems}
            exclusions={finalService.exclusions}
            finePrint={finalService.finePrint}
            heading="Детальний опис послуги та склад ціни"
          />

          <div className="mt-6">
            <CheckoutForm
              variant="emerald"
              selectedService={{
                id: finalService.id,
                name: finalService.name,
                priceUah: finalService.priceUah,
                durationMinutes: finalService.durationMinutes,
              }}
              onCancel={handleCheckoutCancel}
            />
          </div>
        </div>
      )}

      {stack.length > 0 && (
        <div className="mt-8 flex flex-col gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={resetWizard}
            className="text-sm font-medium text-stone-600 underline-offset-4 hover:text-stone-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2"
          >
            Почати діагностику спочатку
          </button>
          <Link
            href="/"
            className="text-center text-sm font-medium text-brand-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2 sm:text-right"
          >
            На головну
          </Link>
        </div>
      )}
    </section>
  );
}
