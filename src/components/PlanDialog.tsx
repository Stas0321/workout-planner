import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { days, planSchema } from "../domain/models";
import type { PlanDraft, PlanItem } from "../domain/models";
import { usePlannerStore } from "../store/plannerStore";
import { message } from "../data/http";
import "./PlanDialog.scss";
export function PlanDialog({
  exercise,
  id,
  name,
  item,
  onClose,
  onSuccess,
}: {
  exercise?: string;
  id?: string;
  name?: string;
  item?: PlanItem;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const add = usePlannerStore((s) => s.add);
  const update = usePlannerStore((s) => s.update);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlanDraft>({
    resolver: zodResolver(planSchema),
    defaultValues: item ?? {
      exerciseId: exercise ?? id ?? "",
      exerciseName: name ?? "",
      day: "Пн",
      sets: 3,
      reps: 10,
      note: "",
    },
  });
  const mutation = useMutation({
    mutationFn: async (data: PlanDraft) => {
      await Promise.resolve();
      if (item) update(item.id, data);
      else add(data);
    },
    onSuccess: () => {
      onSuccess();
      onClose();
    },
  });
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      className="plan-dialog"
      ref={dialog}
      aria-labelledby="plan-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!mutation.isPending) onClose();
      }}
    >
      <h2 id="plan-title">{item ? "Редагувати вправу" : "Додати до плану"}</h2>
      <p>{item?.exerciseName ?? name}</p>
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))} noValidate>
        <fieldset disabled={mutation.isPending}>
          <label>
            День тренування
            <select {...register("day")}>
              {days.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <div className="plan-dialog__row">
            <label>
              Підходи
              <input
                type="number"
                aria-label="Підходи" aria-invalid={!!errors.sets} {...register("sets", { valueAsNumber: true })}
              />
              <span role="alert">{errors.sets?.message}</span>
            </label>
            <label>
              Повторення
              <input
                type="number"
                aria-label="Повторення" aria-invalid={!!errors.reps} {...register("reps", { valueAsNumber: true })}
              />
              <span role="alert">{errors.reps?.message}</span>
            </label>
          </div>
          <label>
            Нотатка
            <textarea {...register("note")} />
            <span role="alert">{errors.note?.message}</span>
          </label>
          {mutation.isError && <p role="alert">{message(mutation.error)}</p>}
          <div className="plan-dialog__actions">
            <button
              className="button button--quiet"
              type="button"
              onClick={onClose}
            >
              Скасувати
            </button>
            <button className="button" type="submit">
              {mutation.isPending ? "Збереження…" : "Зберегти"}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
