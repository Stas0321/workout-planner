import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { exercisesQuery } from "../data/queries";
import { usePlannerStore } from "../store/plannerStore";
import { ExerciseCard } from "../components/ExerciseCard";
import { Feedback } from "../components/Feedback";
import "./Dashboard.scss";
export default function Dashboard() {
  const { data, isPending, isError, refetch } = useQuery(exercisesQuery);
  const items = usePlannerStore((s) => s.items);
  const preferences = usePlannerStore((s) => s.preferences);
  const completed = items.filter((i) => i.completed).length;
  const percent = items.length
    ? Math.round((completed / items.length) * 100)
    : 0;
  return (
    <>
      <div className="dashboard__welcome">
        <div>
          <p className="eyebrow">Твій простір для руху</p>
          <h1>
            Привіт, {preferences.name} <span>✳</span>
          </h1>
          <p className="subheading">Кожне тренування — ще один крок до себе.</p>
        </div>
        <Link className="button button--quiet" to="/plan">
          Відкрити мій план ↗
        </Link>
      </div>
      <section className="dashboard__hero">
        <div>
          <span className="dashboard__tag">BUILD YOUR OWN ROUTINE</span>
          <h2>
            Твій темп.
            <br />
            Твій план.
            <br />
            <em>Твій прогрес.</em>
          </h2>
          <p>
            Знайди вправи, склади зручний розклад
            <br />
            та відмічай кожен зроблений крок.
          </p>
          <Link className="button" to="/exercises">
            Знайти свою вправу <span>→</span>
          </Link>
        </div>
        <div className="dashboard__art" aria-hidden="true">
          <span>MOVE</span>
          <div className="dashboard__rings" />
          <strong>
            01 / START
            <br />
            <small>ПОЧНИ З МАЛОГО</small>
          </strong>
        </div>
      </section>
      <section className="dashboard__stats" aria-label="Прогрес">
        <div>
          <span>У твоєму плані</span>
          <strong>
            {items.length}
            <small> вправ</small>
          </strong>
        </div>
        <div>
          <span>Вже виконано</span>
          <strong>
            {completed}
            <small> із {items.length}</small>
          </strong>
        </div>
        <div>
          <span>Твій орієнтир</span>
          <strong>
            {preferences.weeklyTarget}
            <small> днів / тиждень</small>
          </strong>
        </div>
        <div>
          <span>Виконання плану</span>
          <strong>{percent}%</strong>
          <progress max={100} value={percent} />
        </div>
      </section>
      <div className="section-heading">
        <h2>Знайди новий рух</h2>
        <Link to="/exercises">Увесь каталог →</Link>
      </div>
      {isPending ? (
        <Feedback title="Завантажуємо вправи…" />
      ) : isError ? (
        <Feedback
          title="Каталог тимчасово недоступний"
          action="Спробувати ще"
          onAction={() => void refetch()}
        />
      ) : (
        <div className="grid">
          {data.slice(0, 3).map((e) => (
            <ExerciseCard key={e.id} exercise={e} />
          ))}
        </div>
      )}
    </>
  );
}
