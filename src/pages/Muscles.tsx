import { Link, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { musclesQuery, exercisesQuery } from "../data/queries";
import { label } from "../domain/models";
import { Feedback } from "../components/Feedback";
import "./Muscles.scss";
export default function Muscles() {
  const muscles = useQuery(musclesQuery);
  const exercises = useQuery(exercisesQuery);
  const [params] = useSearchParams();
  return (
    <>
      <p className="eyebrow">Зрозумій свій рух</p>
      <h1>Карта м’язів</h1>
      <p className="subheading">
        Анатомічний довідник wger, пов’язаний із вправами каталогу.
      </p>
      {muscles.isPending ? (
        <Feedback title="Завантажуємо довідник…" />
      ) : muscles.isError ? (
        <Feedback
          title="Не вдалося отримати довідник"
          action="Повторити"
          onAction={() => void muscles.refetch()}
        />
      ) : (
        <div className="muscles">
          {muscles.data.map((m) => {
            const count = exercises.data?.filter((e) =>
              e.primaryMuscles.some((p) => m.targets.includes(p)),
            ).length;
            return (
              <article
                key={m.id}
                className={
                  "muscles__card" +
                  (params.get("selected") === String(m.id)
                    ? " muscles__card--selected"
                    : "")
                }
              >
                <span className="eyebrow">
                  {m.front ? "Передня поверхня" : "Задня поверхня"}
                </span>
                <h2>{m.targets[0] ? label(m.targets[0]) : m.name}</h2>
                <p>{m.latin}</p>
                {m.targets[0] ? (
                  <Link
                    to={"/exercises?muscle=" + encodeURIComponent(m.targets[0])}
                  >
                    {count === undefined
                      ? "Переглянути вправи"
                      : `${count} вправ у каталозі`}{" "}
                    →
                  </Link>
                ) : (
                  <span>Довідкова анатомічна група</span>
                )}
              </article>
            );
          })}
        </div>
      )}
      {exercises.isError && (
        <Feedback
          title="Кількість вправ недоступна"
          action="Повторити каталог"
          onAction={() => void exercises.refetch()}
        />
      )}
    </>
  );
}
