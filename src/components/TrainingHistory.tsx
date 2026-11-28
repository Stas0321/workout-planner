import { usePlannerStore } from "../store/plannerStore";
import "./TrainingHistory.scss";
export function TrainingHistory() {
  const history = usePlannerStore((s) => s.history);
  return (
    <section className="training-history" aria-label="Історія виконання">
      <h2>Історія тренувань</h2>
      <p>
        Виконань: {history.length} · Повторень:{" "}
        {history.reduce((sum, event) => sum + event.sets * event.reps, 0)}
      </p>
      {!history.length ? (
        <p>Виконані вправи з’являться тут із датою та навантаженням.</p>
      ) : (
        <ol>
          {history.slice(0, 20).map((event) => (
            <li key={event.id}>
              <strong>{event.exerciseName}</strong>
              <span>
                {event.sets} × {event.reps}
              </span>
              <time dateTime={event.completedAt}>
                {new Date(event.completedAt).toLocaleString("uk-UA")}
              </time>
            </li>
          ))}
        </ol>
      )}
      {history.length > 20 && (
        <p>
          Показано останні 20 виконань. Загальна статистика враховує всю
          історію.
        </p>
      )}
    </section>
  );
}
