import { Link } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { exerciseQuery } from "../data/queries";
import { imageURL } from "../data/exerciseRepository";
import type { Exercise } from "../domain/models";
import { label } from "../domain/models";
import "./ExerciseCard.scss";
export function ExerciseCard({ exercise: e }: { exercise: Exercise }) {
  const client = useQueryClient();
  return (
    <article className="exercise-card">
      <Link
        to={"/exercises/" + encodeURIComponent(e.id)}
        onMouseEnter={() => void client.prefetchQuery(exerciseQuery(e.id))}
        onFocus={() => void client.prefetchQuery(exerciseQuery(e.id))}
      >
        <div className="exercise-card__visual">
          {e.images[0] ? (
            <img
              src={imageURL(e.images[0])}
              alt={e.name}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.visibility = "hidden";
              }}
            />
          ) : (
            <span>↗</span>
          )}
          <span className="exercise-card__level">{label(e.level)}</span>
        </div>
        <div className="exercise-card__body">
          <p>{e.primaryMuscles.map(label).join(" · ")}</p>
          <h3>{e.name}</h3>
          <div>
            <span>{label(e.equipment ?? "other")}</span>
            <span aria-hidden="true">↗</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
