import { TrainingHistory } from "../components/TrainingHistory";
import { useState } from "react";
import { Link } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { usePlannerStore } from "../store/plannerStore";
import { days } from "../domain/models";
import type { PlanItem } from "../domain/models";
import { PlanDialog } from "../components/PlanDialog";
import { Feedback } from "../components/Feedback";
import { message } from "../data/http";
import "./Plan.scss";
export default function Plan() {
  const items = usePlannerStore((s) => s.items);
  const toggle = usePlannerStore((s) => s.toggle);
  const remove = usePlannerStore((s) => s.remove);
  const [editing, setEditing] = useState<PlanItem | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const startNewCycle = usePlannerStore((s) => s.startNewCycle);
  const [confirmCycle, setConfirmCycle] = useState(false);
  const [notice, setNotice] = useState("");
  const mutation = useMutation({
    mutationFn: async (action: {
      type: "toggle" | "remove" | "cycle";
      id: string;
    }) => {
      await Promise.resolve();
      if (action.type === "toggle") toggle(action.id);
      else if (action.type === "remove") remove(action.id);
      else startNewCycle();
    },
    onSuccess: (_, action) => {
      setDeleting(null);
      setConfirmCycle(false);
      setNotice(
        action.type === "remove"
          ? "Вправу видалено з плану."
          : "Стан тренування оновлено.",
      );
    },
  });
  return (
    <>
      <p className="eyebrow">Твій ритм на тиждень</p>
      <div className="section-heading">
        <h1>Мій план</h1>
        <Link className="button" to="/exercises">
          ＋ Додати вправу
        </Link>
      </div>
      <p className="subheading">
        {items.filter((i) => i.completed).length} / {items.length} вправ
        виконано. План зберігається у цьому браузері.
      </p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {mutation.isError && (
        <Feedback
          title="Не вдалося зберегти зміни"
          description={message(mutation.error)}
          action="Повторити"
          onAction={() =>
            mutation.variables && mutation.mutate(mutation.variables)
          }
        />
      )}{" "}
      {!items.length ? (
        <Feedback
          title="Почни з першого руху"
          description="Обери вправу в каталозі й додай її до свого плану."
        />
      ) : (
        days.map((day) => {
          const group = items.filter((i) => i.day === day);
          if (!group.length) return null;
          return (
            <section className="plan__day" key={day}>
              <div className="plan__day-label">
                {day}
                <small>{group.length} вправ</small>
              </div>
              <div className="plan__entries">
                {group.map((item) => (
                  <article
                    className={
                      "plan__item" + (item.completed ? " plan__item--done" : "")
                    }
                    key={item.id}
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      disabled={mutation.isPending}
                      aria-label={"Виконано: " + item.exerciseName}
                      onChange={() =>
                        mutation.mutate({ type: "toggle", id: item.id })
                      }
                    />
                    <div>
                      <Link
                        to={"/exercises/" + encodeURIComponent(item.exerciseId)}
                      >
                        {item.exerciseName}
                      </Link>
                      <p>
                        {item.sets} підходи × {item.reps} повторень
                      </p>
                      {item.note && <p>{item.note}</p>}
                    </div>
                    <div className="plan__actions">
                      <button
                        disabled={mutation.isPending}
                        onClick={() => {
                          setEditing(item);
                          setNotice("");
                        }}
                      >
                        Редагувати
                      </button>
                      <button
                        disabled={mutation.isPending}
                        onClick={() => setDeleting(item.id)}
                      >
                        Видалити
                      </button>
                    </div>
                    {deleting === item.id && (
                      <div
                        className="plan__confirm"
                        role="group"
                        aria-label="Підтвердження видалення"
                      >
                        <p>Прибрати цю вправу з плану?</p>
                        <button
                          className="button"
                          disabled={mutation.isPending}
                          onClick={() =>
                            mutation.mutate({ type: "remove", id: item.id })
                          }
                        >
                          {mutation.isPending ? "Видалення…" : "Підтвердити"}
                        </button>
                        <button
                          className="button button--quiet"
                          onClick={() => setDeleting(null)}
                        >
                          Скасувати
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })
      )}
      {!!items.some((item) => item.completed) && (
        <button
          className="button button--quiet"
          onClick={() => setConfirmCycle(true)}
        >
          Почати новий цикл
        </button>
      )}
      {confirmCycle && (
        <div className="plan__confirm" role="group" aria-label="Новий цикл">
          <p>Скинути відмітки виконання? План та історія залишаться.</p>
          <button
            className="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ type: "cycle", id: "" })}
          >
            Підтвердити новий цикл
          </button>
          <button
            className="button button--quiet"
            onClick={() => setConfirmCycle(false)}
          >
            Скасувати
          </button>
        </div>
      )}
      <TrainingHistory />
      {editing && (
        <PlanDialog
          item={editing}
          onClose={() => setEditing(null)}
          onSuccess={() => setNotice("План оновлено.")}
        />
      )}
    </>
  );
}
