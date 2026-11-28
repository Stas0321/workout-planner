import { test } from "node:test";
import assert from "node:assert/strict";
const storage = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  },
  configurable: true,
});
Object.defineProperty(globalThis, "window", { value: {localStorage: globalThis.localStorage}, configurable: true });
const { usePlannerStore } = await import("../src/store/plannerStore.ts");
test("plan CRUD, completion and persistence form one client workflow", () => {
  const draft = {
    exerciseId: "squat",
    exerciseName: "Squat",
    day: "Пн" as const,
    sets: 3,
    reps: 10,
    note: "",
  };
  usePlannerStore.getState().add(draft);
  const item = usePlannerStore.getState().items[0];
  assert.ok(item.id);
  usePlannerStore.getState().update(item.id, { ...draft, sets: 5 });
  assert.equal(usePlannerStore.getState().items[0].sets, 5);
  usePlannerStore.getState().toggle(item.id);
  assert.equal(usePlannerStore.getState().items[0].completed, true);
  const saved = JSON.parse(storage.get("workout-planner-v1")!);
  assert.equal(saved.state.items[0].completed, true);
  assert.equal(saved.state.items[0].sets, 5);
  usePlannerStore.getState().remove(item.id);
  assert.equal(usePlannerStore.getState().items.length, 0);
});
test("invalid data cannot enter plan state", () => {
  assert.throws(() =>
    usePlannerStore
      .getState()
      .add({
        exerciseId: "",
        exerciseName: "",
        day: "Пн",
        sets: 0,
        reps: 0,
        note: "",
      }),
  );
  assert.equal(usePlannerStore.getState().items.length, 0);
});
