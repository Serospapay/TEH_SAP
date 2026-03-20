import { Schema, model, models, type InferSchemaType } from "mongoose";

const answerSchema = new Schema(
  {
    label: {
      type: String,
      required: [true, "Текст відповіді обов'язковий"],
      trim: true,
      maxlength: 400,
    },
    /** Підказка під кнопкою (дрібним шрифтом) */
    hint: {
      type: String,
      trim: true,
      maxlength: 220,
      required: false,
    },
    /** Якщо відповідь веде до послуги — додатковий контекст до підсумку (переваги сценарію) */
    outcomeNote: {
      type: String,
      trim: true,
      maxlength: 600,
      required: false,
    },
    /** Наступне питання у дереві (взаємовиключно з repairServiceId) */
    nextQuestionId: {
      type: Schema.Types.ObjectId,
      ref: "DiagnosticQuestion",
      required: false,
      default: undefined,
    },
    /** Завершення діагностики — послуга ремонту (взаємовиключно з nextQuestionId) */
    repairServiceId: {
      type: Schema.Types.ObjectId,
      ref: "RepairService",
      required: false,
      default: undefined,
    },
  },
  { _id: false }
);

const diagnosticQuestionSchema = new Schema(
  {
    questionText: {
      type: String,
      required: [true, "Текст питання обов'язковий"],
      trim: true,
      maxlength: 800,
    },
    /** Підказка під формулюванням питання (критерії, обмеження онлайн-оцінки) */
    questionHint: {
      type: String,
      trim: true,
      maxlength: 900,
      required: false,
    },
    /** Стартове питання дерева (рівно одне з true після сіду) */
    isFirst: {
      type: Boolean,
      default: false,
      index: true,
    },
    answers: {
      type: [answerSchema],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length >= 1,
        message: "Потрібна хоча б одна відповідь",
      },
    },
  },
  {
    timestamps: true,
    collection: "diagnostic_questions",
  }
);

diagnosticQuestionSchema.pre("validate", function (next) {
  const doc = this;
  for (let i = 0; i < doc.answers.length; i += 1) {
    const opt = doc.answers[i];
    const hasNext = opt.nextQuestionId != null;
    const hasRepair = opt.repairServiceId != null;
    if (hasNext === hasRepair) {
      next(
        new Error(
          `answers[${i}]: потрібно рівно одне з полів nextQuestionId або repairServiceId`
        )
      );
      return;
    }
  }
  next();
});

export type DiagnosticQuestion = InferSchemaType<
  typeof diagnosticQuestionSchema
>;
export const DiagnosticQuestionModel =
  models.DiagnosticQuestion ??
  model("DiagnosticQuestion", diagnosticQuestionSchema);
