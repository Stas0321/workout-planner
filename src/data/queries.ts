import { queryOptions } from "@tanstack/react-query";
import { exerciseRepository } from "./exerciseRepository";
import { muscleRepository } from "./muscleRepository";
export const exercisesQuery = queryOptions({
  queryKey: ["exercises"],
  queryFn: ({ signal }) => exerciseRepository.getAll(signal),
  staleTime: 3600000,
  retry: 1,
});
export const musclesQuery = queryOptions({
  queryKey: ["muscles"],
  queryFn: ({ signal }) => muscleRepository.getAll(signal),
  staleTime: 3600000,
  retry: 1,
});
export const exerciseQuery = (id: string) =>
  queryOptions({
    queryKey: ["exercise", id],
    queryFn: ({ signal }) => exerciseRepository.getById(id, signal),
    staleTime: 3600000,
    retry: 1,
  });
