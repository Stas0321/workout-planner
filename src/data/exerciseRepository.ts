import { z } from "zod";
import { exerciseSchema } from "../domain/models";
import type { Exercise } from "../domain/models";
import { getJSON } from "./http";
const root = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/";
export const imageURL = (path: string) =>
  `${root}exercises/${path.split("/").map(encodeURIComponent).join("/")}`;
export const exerciseRepository = {
  async getAll(signal?: AbortSignal) {
    return z
      .array(exerciseSchema)
      .parse(await getJSON(root + "dist/exercises.json", signal));
  },
  async getById(id: string, signal?: AbortSignal): Promise<Exercise> {
    const raw = await getJSON(
      root + "exercises/" + encodeURIComponent(id) + ".json",
      signal,
    );
    return exerciseSchema.parse({ ...(raw as object), id });
  },
};
