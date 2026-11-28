export async function getJSON(
  url: string,
  signal?: AbortSignal,
): Promise<unknown> {
  const response = await fetch(url, { signal });
  if (!response.ok)
    throw new Error(
      `Джерело даних недоступне (HTTP ${response.status}). Повторіть запит.`,
    );
  return response.json();
}
export const message = (error: unknown) =>
  error instanceof Error ? error.message : "Не вдалося виконати дію.";
