/** DTO для онлайн-діагностики (клієнт / Server Actions) */

export interface DiagnosticAnswerDto {
  label: string;
  /** Підказка під варіантом відповіді */
  hint?: string;
  /** Якщо веде до послуги — контекст для підсумку під конкретний сценарій */
  outcomeNote?: string;
  nextQuestionId?: string;
  repairServiceId?: string;
}

export interface DiagnosticQuestionDto {
  id: string;
  questionText: string;
  /** Підказка під питанням (обмеження онлайн-оцінки) */
  questionHint?: string;
  isFirst: boolean;
  answers: DiagnosticAnswerDto[];
}

export interface RepairServiceResultDto {
  id: string;
  name: string;
  priceUah: number;
  durationMinutes: number;
  deviceModelName: string;
  clientSummary?: string;
  scopeBullets: string[];
  priceLineItems: { label: string; amountUah: number }[];
  exclusions: string[];
  finePrint?: string;
}

export type InitialQuestionResult =
  | { ok: true; data: DiagnosticQuestionDto }
  | { ok: false; message: string };

export type QuestionByIdResult =
  | { ok: true; data: DiagnosticQuestionDto }
  | { ok: false; message: string };

export type ServiceResultActionResult =
  | { ok: true; data: RepairServiceResultDto }
  | { ok: false; message: string };
