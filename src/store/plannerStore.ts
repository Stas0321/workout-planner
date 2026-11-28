import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PlanDraft, PlanItem, Preferences } from "../domain/models.ts";
import { planSchema, settingsSchema } from "../domain/models.ts";
interface PlannerState {
  items: PlanItem[];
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
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, completed: !i.completed } : i,
          ),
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
          preferences: settingsSchema.safeParse(s.preferences).success
            ? s.preferences!
            : current.preferences,
          theme: s.theme === "dark" ? "dark" : "light",
        };
      },
    },
  ),
);
