import { z } from "zod";
import { getJSON } from "./http";
import type { Muscle } from "../domain/models";
const relations: Record<number, string[]> = {
  1: ["biceps"],
  2: ["shoulders"],
  4: ["chest"],
  5: ["triceps"],
  6: ["abdominals"],
  7: ["calves"],
  8: ["glutes"],
  9: ["traps", "middle back"],
  10: ["quadriceps"],
  11: ["hamstrings"],
  12: ["lats"],
  13: [],
  14: ["abdominals"],
  15: ["calves"],
  16: ["lower back"],
};
const schema = z.array(
  z.object({
    pk: z.number(),
    fields: z.object({
      name: z.string(),
      name_en: z.string(),
      is_front: z.boolean(),
    }),
  }),
);
export const muscleRepository = {
  async getAll(signal?: AbortSignal): Promise<Muscle[]> {
    const data = schema.parse(
      await getJSON(
        "https://raw.githubusercontent.com/wger-project/wger/master/wger/exercises/fixtures/muscles.json",
        signal,
      ),
    );
    return data.map((m) => ({
      id: m.pk,
      name: m.fields.name_en || m.fields.name,
      latin: m.fields.name,
      front: m.fields.is_front,
      targets: relations[m.pk] ?? [],
    }));
  },
};
