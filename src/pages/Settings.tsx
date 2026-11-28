import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { settingsSchema } from "../domain/models";
import type { Preferences } from "../domain/models";
import { usePlannerStore } from "../store/plannerStore";
import { message } from "../data/http";
import "./Settings.scss";
export default function Settings() {
  const preferences = usePlannerStore((s) => s.preferences);
  const save = usePlannerStore((s) => s.setPreferences);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Preferences>({
    resolver: zodResolver(settingsSchema),
    defaultValues: preferences,
  });
  const mutation = useMutation({
    mutationFn: async (data: Preferences) => {
      await Promise.resolve();
      save(data);
    },
  });
  return (
    <>
      <p className="eyebrow">Налаштуй під себе</p>
      <h1>Твої орієнтири</h1>
      <p className="subheading">
        Особисті налаштування допоможуть тримати обраний ритм.
      </p>
      <section className="settings">
        <form
          onSubmit={handleSubmit((data) => mutation.mutate(data))}
          noValidate
        >
          <fieldset disabled={mutation.isPending}>
            <label>
              Як до тебе звертатися?
              <input aria-label="Як до тебе звертатися?" aria-invalid={!!errors.name} {...register("name")} />
              <span role="alert">{errors.name?.message}</span>
            </label>
            <label>
              Твоя ціль
              <select {...register("goal")}>
                <option>Сила</option>
                <option>Витривалість</option>
                <option>Загальна форма</option>
              </select>
            </label>
            <label>
              Орієнтир тренувальних днів на тиждень
              <input
                type="number"
                {...register("weeklyTarget", { valueAsNumber: true })}
              />
              <span role="alert">{errors.weeklyTarget?.message}</span>
            </label>
            <button className="button" type="submit">
              {mutation.isPending ? "Збереження…" : "Зберегти налаштування"}
            </button>
          </fieldset>
        </form>
        {mutation.isSuccess && (
          <p className="success" role="status">
            Налаштування збережено.
          </p>
        )}
        {mutation.isError && <p role="alert">{message(mutation.error)}</p>}
        <p className="settings__note">
          План, тема та налаштування зберігаються локально. Очищення даних
          браузера видалить їх.
        </p>
      </section>
    </>
  );
}
