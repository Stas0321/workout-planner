import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  PlanDraft,
  PlanItem,
  Preferences,
  Completion,
} from "../domain/models.ts";
import {
  planSchema,
  settingsSchema,
  completionSchema,
} from "../domain/models.ts";
interface PlannerState {
  items: PlanItem[];
  history: Completion[];
  startNewCycle: () => void;
  preferences: Preferences;
  theme: "light" | "dark";
  add: (draft: PlanDraft) => void;
  update: (id: string, draft: PlanDraft) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
  setPreferences: (preferences: Preferences) => void;
  toggleTheme: () => void;
}
export const usePlannerStore = create<PlannerState>()(
  persist(
    (set) => ({
      items: [],
      history: [],
      preferences: {
        name: "Спортсмен",
        goal: "Загальна форма",
        weeklyTarget: 3,
      },
      theme: "light",
      add: (draft) => {
        const data = planSchema.parse(draft);
        set((s) => ({
          items: [
            ...s.items,
            {
              ...data,
              id: crypto.randomUUID(),
              completed: false,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },
      update: (id, draft) => {
        const data = planSchema.parse(draft);
        set((s) => ({
          items: s.items.map((item) =>
            item.id === id ? { ...item, ...data } : item,
          ),
        }));
      },
      remove: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      toggle: (id) =>
        set((s) => {
          const item = s.items.find((i) => i.id === id);
          if (!item) return s;
          if (item.completed)
            return {
              items: s.items.map((i) =>
                i.id === id
                  ? { ...i, completed: false, completionId: undefined }
                  : i,
              ),
              history: s.history.filter(
                (event) => event.id !== item.completionId,
              ),
            };
          const event: Completion = {
            id: crypto.randomUUID(),
            planItemId: item.id,
            exerciseName: item.exerciseName,
            sets: item.sets,
            reps: item.reps,
            completedAt: new Date().toISOString(),
          };
          return {
            items: s.items.map((i) =>
              i.id === id
                ? { ...i, completed: true, completionId: event.id }
                : i,
            ),
            history: [event, ...s.history],
          };
        }),
      startNewCycle: () =>
        set((s) => ({
          items: s.items.map((i) => ({
            ...i,
            completed: false,
            completionId: undefined,
          })),
        })),
      setPreferences: (preferences) =>
        set({ preferences: settingsSchema.parse(preferences) }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
    }),
    {
      name: "workout-planner-v1",
      version: 1,
      partialize: (s) => ({
        items: s.items,
        history: s.history,
        preferences: s.preferences,
        theme: s.theme,
      }),
      merge: (stored, current) => {
        const s = stored as Partial<PlannerState> | undefined;
        if (!s) return current;
        const items = Array.isArray(s.items)
          ? s.items.filter(
              (i) =>
                planSchema.safeParse(i).success &&
                typeof i.id === "string" &&
                typeof i.completed === "boolean",
            )
          : [];
        return {
          ...current,
          items,
          history: Array.isArray(s.history)
            ? s.history.filter(
                (event) => completionSchema.safeParse(event).success,
              )
            : [],
          preferences: settingsSchema.safeParse(s.preferences).success
            ? s.preferences!
            : current.preferences,
          theme: s.theme === "dark" ? "dark" : "light",
        };
      },
    },
  ),
);
