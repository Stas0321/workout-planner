import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { exercisesQuery } from "../data/queries";
import { filterExercises, label } from "../domain/models";
import { Feedback } from "../components/Feedback";
import { ExerciseCard } from "../components/ExerciseCard";
import "./Catalog.scss";
export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const query = useQuery(exercisesQuery);
  const search = params.get("q") ?? "";
  const muscle = params.get("muscle") ?? "";
  const level = params.get("level") ?? "";
  const equipment = params.get("equipment") ?? "";
  const sort = params.get("sort") ?? "az";
  const raw = Number(params.get("page"));
  const requested = Number.isSafeInteger(raw) && raw > 0 ? raw : 1;
  const data = query.data ?? [];
  const filtered = filterExercises(
    data,
    search,
    muscle,
    level,
    sort,
    equipment,
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const page = Math.min(requested, pages);
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key === "q" });
  }
  return (
    <>
      <p className="eyebrow">Обирай усвідомлено</p>
      <h1>Бібліотека руху</h1>
      <p className="subheading">
        Вправи для твого наступного тренування. Знайди те, що підходить саме
        тобі.
      </p>
      <div className="catalog__filters">
        <label className="catalog__search">
          Пошук
          <input
            value={search}
            onChange={(e) => change("q", e.target.value)}
            placeholder="Назва вправи англійською…"
          />
        </label>
        <label>
          М’язова група
          <select
            value={muscle}
            onChange={(e) => change("muscle", e.target.value)}
          >
            <option value="">Усі групи</option>
            {[...new Set(data.flatMap((e) => e.primaryMuscles))]
              .sort()
              .map((m) => (
                <option key={m} value={m}>
                  {label(m)}
                </option>
              ))}
          </select>
        </label>
        <label>
          Рівень
          <select
            value={level}
            onChange={(e) => change("level", e.target.value)}
          >
            <option value="">Усі рівні</option>
            {["beginner", "intermediate", "expert"].map((l) => (
              <option key={l} value={l}>
                {label(l)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Обладнання
          <select
            aria-label="Обладнання"
            value={equipment}
            onChange={(e) => change("equipment", e.target.value)}
          >
            <option value="">Усе обладнання</option>
            {[...new Set(data.map((e) => e.equipment ?? "__none"))]
              .sort()
              .map((value) => (
                <option key={value} value={value}>
                  {label(value)}
                </option>
              ))}
          </select>
        </label>
        <label>
          Сортування
          <select value={sort} onChange={(e) => change("sort", e.target.value)}>
            <option value="az">Назва A–Z</option>
            <option value="za">Назва Z–A</option>
            <option value="level">Спочатку простіші</option>
          </select>
        </label>
      </div>
      {query.isPending ? (
        <Feedback title="Завантажуємо каталог…" />
      ) : query.isError ? (
        <Feedback
          title="Не вдалося завантажити вправи"
          description={query.error.message}
          action="Повторити"
          onAction={() => void query.refetch()}
        />
      ) : (
        <>
          <div className="catalog__count">
            <span>Знайдено {filtered.length} вправ</span>
            <button onClick={() => setParams({})}>Скинути фільтри</button>
          </div>
          {!filtered.length ? (
            <Feedback
              title="Нічого не знайдено"
              description="Спробуй іншу назву або прибери частину фільтрів."
            />
          ) : (
            <>
              <div className="grid">
                {filtered.slice((page - 1) * 12, page * 12).map((e) => (
                  <ExerciseCard key={e.id} exercise={e} />
                ))}
              </div>
              <nav
                className="catalog__pagination"
                aria-label="Сторінки каталогу"
              >
                <button
                  className="button button--quiet"
                  disabled={page === 1}
                  onClick={() => change("page", String(page - 1))}
                >
                  ← Назад
                </button>
                <span>
                  {page} / {pages}
                </span>
                <button
                  className="button button--quiet"
                  disabled={page === pages}
                  onClick={() => change("page", String(page + 1))}
                >
                  Далі →
                </button>
              </nav>
            </>
          )}
        </>
      )}
    </>
  );
}
