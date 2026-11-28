import { useState } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { exerciseQuery, musclesQuery } from "../data/queries";
import { imageURL } from "../data/exerciseRepository";
import { label } from "../domain/models";
import { Feedback } from "../components/Feedback";
import { PlanDialog } from "../components/PlanDialog";
import "./ExerciseDetails.scss";
export default function ExerciseDetails() {
  const { id = "" } = useParams();
  const query = useQuery(exerciseQuery(id));
  const muscles = useQuery(musclesQuery);
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  if (query.isPending) return <Feedback title="Завантажуємо вправу…" />;
  if (query.isError)
    return (
      <Feedback
        title="Вправу не знайдено або джерело недоступне"
        description={query.error.message}
        action="Повторити"
        onAction={() => void query.refetch()}
      />
    );
  const e = query.data;
  const related =
    muscles.data?.filter((m) =>
      m.targets.some((target) => e.primaryMuscles.includes(target)),
    ) ?? [];
  return (
    <>
      <Link className="detail__back" to="/exercises">
        ← До каталогу
      </Link>
      <div className="detail__heading">
        <div>
          <p className="eyebrow">
            {label(e.category)} · {label(e.level)}
          </p>
          <h1>{e.name}</h1>
          <p className="subheading">
            {e.primaryMuscles.map(label).join(" · ")} /{" "}
            {label(e.equipment ?? "other")}
          </p>
        </div>
        <button
          className="button"
          onClick={() => {
            setSuccess(false);
            setOpen(true);
          }}
        >
          ＋ Додати до плану
        </button>
      </div>
      {success && (
        <p className="success" role="status">
          Вправу додано. <Link to="/plan">Перейти до плану →</Link>
        </p>
      )}
      <div className="detail__grid">
        <div className="detail__images">
          {e.images.map((path) => (
            <img key={path} src={imageURL(path)} alt={e.name} loading="lazy" />
          ))}
        </div>
        <section className="detail__instructions">
          <h2>Техніка виконання</h2>
          <ol>
            {e.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          <p className="detail__source">
            Оригінальні інструкції джерела наведено англійською.
          </p>
          <h3>М’язи у роботі</h3>
          {muscles.isError ? (
            <button
              className="button button--quiet"
              onClick={() => void muscles.refetch()}
            >
              Повторити завантаження м’язів
            </button>
          ) : muscles.isPending ? (
            <p>Завантаження довідника…</p>
          ) : (
            <ul>
              {related.map((m) => (
                <li key={m.id}>
                  <Link to={"/muscles?selected=" + m.id}>{m.latin}</Link>
                </li>
              ))}
            </ul>
          )}
          {!!e.secondaryMuscles.length && (
            <p>Також: {e.secondaryMuscles.map(label).join(", ")}</p>
          )}
        </section>
      </div>
      {open && (
        <PlanDialog
          key={e.id}
          id={e.id}
          name={e.name}
          onClose={() => setOpen(false)}
          onSuccess={() => setSuccess(true)}
        />
      )}
    </>
  );
}
