import { test } from "node:test";
import assert from "node:assert/strict";
import {
  filterExercises,
  planSchema,
  settingsSchema,
} from "../src/domain/models.ts";
const exercise = {
  id: "a",
  name: "Squat",
  level: "beginner",
  equipment: null,
  primaryMuscles: ["quadriceps"],
  secondaryMuscles: [],
  instructions: [],
  images: [],
  category: "strength",
};
test("filters combine search, muscle and level without mutating source", () => {
  const input = [
    exercise,
    {
      ...exercise,
      id: "b",
      name: "Bench",
      primaryMuscles: ["chest"],
      level: "expert",
    },
  ];
  assert.equal(
    filterExercises(input, "squ", "quadriceps", "beginner", "az").length,
    1,
  );
  assert.equal(filterExercises(input, "", "chest", "beginner", "az").length, 0);
  assert.equal(filterExercises(input, "", "", "", "az")[0].name, "Bench");
  assert.equal(input[0].name, "Squat");
});
test("plan schema rejects zero, NaN and fractional repetitions", () => {
  const draft = {
    exerciseId: "a",
    exerciseName: "Squat",
    day: "Пн",
    sets: 3,
    reps: 10,
    note: "",
  };
  assert.equal(planSchema.safeParse(draft).success, true);
  for (const reps of [0, NaN, 3.5, 101])
    assert.equal(planSchema.safeParse({ ...draft, reps }).success, false);
  assert.equal(
    planSchema.safeParse({ ...draft, exerciseId: "" }).success,
    false,
  );
});
test("preferences enforce name and weekly target", () => {
  assert.equal(
    settingsSchema.safeParse({ name: " ", goal: "Сила", weeklyTarget: 8 })
      .success,
    false,
  );
  assert.equal(
    settingsSchema.parse({ name: " Тест ", goal: "Сила", weeklyTarget: 3 })
      .name,
    "Тест",
  );
});

test("equipment combines with other filters and distinguishes unspecified from bodyweight", () => {
  const bodyweight = { ...exercise, equipment: "body only" };
  const unknown = { ...exercise, id: "b", equipment: null };
  const dumbbell = { ...exercise, id: "c", equipment: "dumbbell" };
  const data = [bodyweight, unknown, dumbbell];
  assert.deepEqual(
    filterExercises(
      data,
      "squ",
      "quadriceps",
      "beginner",
      "az",
      "dumbbell",
    ).map((e) => e.id),
    ["c"],
  );
  assert.deepEqual(
    filterExercises(data, "", "", "", "az", "__none").map((e) => e.id),
    ["b"],
  );
  assert.deepEqual(
    filterExercises(data, "", "", "", "az", "body only").map((e) => e.id),
    ["a"],
  );
  assert.equal(filterExercises(data, "", "", "", "az").length, 3);
});
