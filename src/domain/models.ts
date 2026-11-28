import { z } from "zod";
export const exerciseSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.string(),
  equipment: z.string().nullable(),
  primaryMuscles: z.array(z.string()),
  secondaryMuscles: z.array(z.string()),
  instructions: z.array(z.string()),
  images: z.array(z.string()),
  category: z.string(),
});
export type Exercise = z.infer<typeof exerciseSchema>;
export interface Muscle {
  id: number;
  name: string;
  latin: string;
  front: boolean;
  targets: string[];
}
export const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"] as const;
export const planSchema = z.object({
  exerciseId: z.string().min(1, "Оберіть вправу"),
  exerciseName: z.string().min(1),
  day: z.enum(days),
  sets: z
    .number()
    .int()
    .min(1, "Мінімум 1 підхід")
    .max(20, "Максимум 20 підходів"),
  reps: z
    .number()
    .int()
    .min(1, "Мінімум 1 повторення")
    .max(100, "Максимум 100 повторень"),
  note: z.string().trim().max(300, "Максимум 300 символів"),
});
export type PlanDraft = z.infer<typeof planSchema>;
export type PlanItem = PlanDraft & {
  id: string;
  completed: boolean;
  completionId?: string;
  createdAt: string;
};
export const settingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Введіть щонайменше 2 символи")
    .max(40, "Максимум 40 символів"),
  goal: z.enum(["Сила", "Витривалість", "Загальна форма"]),
  weeklyTarget: z.number().int().min(1, "Мінімум 1").max(7, "Максимум 7"),
});
export type Preferences = z.infer<typeof settingsSchema>;
export const labels: Record<string, string> = {
  beginner: "Початковий",
  intermediate: "Середній",
  expert: "Досвідчений",
  abdominals: "Прес",
  biceps: "Біцепс",
  calves: "Литки",
  chest: "Груди",
  forearms: "Передпліччя",
  glutes: "Сідниці",
  hamstrings: "Задня поверхня стегна",
  lats: "Найширші",
  "lower back": "Поперек",
  "middle back": "Спина",
  neck: "Шия",
  quadriceps: "Квадрицепс",
  shoulders: "Плечі",
  traps: "Трапеції",
  triceps: "Трицепс",
  "body only": "Власна вага",
  dumbbell: "Гантелі",
  barbell: "Штанга",
  cable: "Блок",
  machine: "Тренажер",
  kettlebells: "Гирі",
  bands: "Еспандер",
  other: "Інше",
  __none: "Не вказано",
  "foam roll": "Масажний ролик",
  "e-z curl bar": "EZ-гриф",
  "exercise ball": "Фітбол",
  "medicine ball": "Медбол",
  strength: "Сила",
  stretching: "Розтяжка",
  cardio: "Кардіо",
  plyometrics: "Пліометрика",
  powerlifting: "Пауерліфтинг",
  "olympic weightlifting": "Важка атлетика",
  strongman: "Стронгмен",
};
export const label = (value: string) => labels[value] ?? value;
export function filterExercises(
  exercises: Exercise[],
  search: string,
  muscle: string,
  level: string,
  sort: string,
  equipment = "",
) {
  const result = exercises.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase().trim()) &&
      (!muscle || e.primaryMuscles.includes(muscle)) &&
      (!level || e.level === level) &&
      (!equipment || (e.equipment ?? "__none") === equipment),
  );
  return [...result].sort((a, b) =>
    sort === "za"
      ? b.name.localeCompare(a.name)
      : sort === "level"
        ? ["beginner", "intermediate", "expert"].indexOf(a.level) -
            ["beginner", "intermediate", "expert"].indexOf(b.level) ||
          a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name),
  );
}

export const completionSchema = z.object({
  id: z.string(),
  planItemId: z.string(),
  exerciseName: z.string(),
  sets: z.number().int().positive(),
  reps: z.number().int().positive(),
  completedAt: z.iso.datetime(),
});
export type Completion = z.infer<typeof completionSchema>;
