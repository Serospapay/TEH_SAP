"use server";

import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import {
  DiagnosticQuestionModel,
  RepairServiceModel,
} from "@/models";
import type {
  DiagnosticAnswerDto,
  DiagnosticQuestionDto,
  InitialQuestionResult,
  QuestionByIdResult,
  RepairServiceResultDto,
  ServiceResultActionResult,
} from "@/types/diagnostic";

type AnswerLean = {
  label: string;
  hint?: string | null;
  outcomeNote?: string | null;
  nextQuestionId?: mongoose.Types.ObjectId | null;
  repairServiceId?: mongoose.Types.ObjectId | null;
};

type QuestionLeanDoc = {
  _id: mongoose.Types.ObjectId;
  questionText: string;
  questionHint?: string | null;
  isFirst?: boolean;
  answers: AnswerLean[];
};

type RepairServiceLeanDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  priceUah: number;
  durationMinutes: number;
  clientSummary?: string | null;
  scopeBullets?: string[];
  priceLineItems?: { label: string; amountUah: number }[];
  exclusions?: string[];
  finePrint?: string | null;
  deviceModel?: { name: string } | mongoose.Types.ObjectId | null;
};

function mapAnswer(raw: AnswerLean): DiagnosticAnswerDto {
  const next =
    raw.nextQuestionId != null
      ? (raw.nextQuestionId as mongoose.Types.ObjectId).toString()
      : undefined;
  const repair =
    raw.repairServiceId != null
      ? (raw.repairServiceId as mongoose.Types.ObjectId).toString()
      : undefined;
  const hint =
    typeof raw.hint === "string" && raw.hint.trim() !== ""
      ? raw.hint.trim()
      : undefined;
  const outcomeNote =
    typeof raw.outcomeNote === "string" && raw.outcomeNote.trim() !== ""
      ? raw.outcomeNote.trim()
      : undefined;
  return {
    label: raw.label,
    ...(hint ? { hint } : {}),
    ...(outcomeNote ? { outcomeNote } : {}),
    ...(next ? { nextQuestionId: next } : {}),
    ...(repair ? { repairServiceId: repair } : {}),
  };
}

function mapQuestion(doc: {
  _id: mongoose.Types.ObjectId;
  questionText: string;
  questionHint?: string | null;
  isFirst: boolean;
  answers: AnswerLean[];
}): DiagnosticQuestionDto {
  const qh =
    typeof doc.questionHint === "string" && doc.questionHint.trim() !== ""
      ? doc.questionHint.trim()
      : undefined;
  return {
    id: doc._id.toString(),
    questionText: doc.questionText,
    ...(qh ? { questionHint: qh } : {}),
    isFirst: doc.isFirst,
    answers: doc.answers.map((a) => mapAnswer(a)),
  };
}

export async function getInitialQuestion(): Promise<InitialQuestionResult> {
  try {
    await connectDB();
    const firstCandidates = await DiagnosticQuestionModel.find({
      isFirst: true,
    })
      .sort({ createdAt: 1 })
      .limit(1)
      .lean()
      .exec();
    let row = firstCandidates[0] ?? null;

    if (!row) {
      const fallback = await DiagnosticQuestionModel.find({})
        .sort({ createdAt: 1 })
        .limit(1)
        .lean()
        .exec();
      row = fallback[0] ?? null;
    }

    if (!row) {
      return {
        ok: false,
        message:
          "Діагностичне дерево не налаштоване. Запустіть сідер: npm run seed",
      };
    }

    const q = row as unknown as QuestionLeanDoc;
    return {
      ok: true,
      data: mapQuestion({
        _id: q._id,
        questionText: q.questionText,
        questionHint: q.questionHint,
        isFirst: Boolean(q.isFirst),
        answers: q.answers,
      }),
    };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити перше питання";
    return { ok: false, message };
  }
}

export async function getQuestionById(
  questionId: string
): Promise<QuestionByIdResult> {
  try {
    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return { ok: false, message: "Невірний ідентифікатор питання" };
    }
    await connectDB();
    const raw = await DiagnosticQuestionModel.findById(questionId)
      .lean()
      .exec();
    if (!raw) {
      return { ok: false, message: "Питання не знайдено" };
    }
    const row = raw as unknown as QuestionLeanDoc;
    return {
      ok: true,
      data: mapQuestion({
        _id: row._id,
        questionText: row.questionText,
        questionHint: row.questionHint,
        isFirst: Boolean(row.isFirst),
        answers: row.answers,
      }),
    };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити питання";
    return { ok: false, message };
  }
}

export async function getServiceResult(
  serviceId: string
): Promise<ServiceResultActionResult> {
  try {
    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return { ok: false, message: "Невірний ідентифікатор послуги" };
    }
    await connectDB();
    const rawService = await RepairServiceModel.findById(serviceId)
      .populate("deviceModel", "name")
      .lean()
      .exec();

    if (!rawService) {
      return { ok: false, message: "Послугу не знайдено" };
    }

    const row = rawService as unknown as RepairServiceLeanDoc;
    const dm = row.deviceModel;
    const deviceModelName =
      dm &&
      !(dm instanceof mongoose.Types.ObjectId) &&
      typeof dm === "object" &&
      "name" in dm &&
      typeof (dm as { name: unknown }).name === "string"
        ? (dm as { name: string }).name
        : "Невідома модель";

    const scopeBullets = Array.isArray(row.scopeBullets) ? row.scopeBullets : [];
    const priceLineItems = Array.isArray(row.priceLineItems)
      ? row.priceLineItems.map((x) => ({
          label: String(x.label),
          amountUah: Number(x.amountUah),
        }))
      : [];
    const exclusions = Array.isArray(row.exclusions) ? row.exclusions : [];
    const cs =
      typeof row.clientSummary === "string" && row.clientSummary.trim() !== ""
        ? row.clientSummary.trim()
        : undefined;
    const fp =
      typeof row.finePrint === "string" && row.finePrint.trim() !== ""
        ? row.finePrint.trim()
        : undefined;

    const data: RepairServiceResultDto = {
      id: (row._id as mongoose.Types.ObjectId).toString(),
      name: row.name,
      priceUah: row.priceUah,
      durationMinutes: row.durationMinutes,
      deviceModelName,
      scopeBullets,
      priceLineItems,
      exclusions,
      ...(cs ? { clientSummary: cs } : {}),
      ...(fp ? { finePrint: fp } : {}),
    };
    return { ok: true, data };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Не вдалося завантажити послугу";
    return { ok: false, message };
  }
}
