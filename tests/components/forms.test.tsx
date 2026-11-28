import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { PlanDialog } from "../../src/components/PlanDialog";
import Settings from "../../src/pages/Settings";
import { usePlannerStore } from "../../src/store/plannerStore";
function mount(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}
describe("PlanDialog", () => {
  it("rejects invalid sets without saving or closing", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    mount(
      <PlanDialog
        id="squat"
        name="Squat"
        onClose={close}
        onSuccess={vi.fn()}
      />,
    );
    const sets = screen.getByRole("spinbutton", { name: "Підходи" });
    await user.clear(sets);
    await user.type(sets, "0");
    await user.click(
      screen.getByRole("button", { name: "Зберегти" }),
    );
    expect(await screen.findByText("Мінімум 1 підхід")).toBeInTheDocument();
    expect(usePlannerStore.getState().items).toHaveLength(0);
    expect(close).not.toHaveBeenCalled();
  });
  it("creates a validated item, persists it and reports success", async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    const success = vi.fn();
    mount(
      <PlanDialog
        id="squat"
        name="Squat"
        onClose={close}
        onSuccess={success}
      />,
    );
    await user.type(screen.getByLabelText("Нотатка"), "  Легкий старт  ");
    await user.click(
      screen.getByRole("button", { name: "Зберегти" }),
    );
    await waitFor(() => expect(close).toHaveBeenCalledOnce());
    expect(success).toHaveBeenCalledOnce();
    expect(usePlannerStore.getState().items[0]).toMatchObject({
      exerciseId: "squat",
      sets: 3,
      reps: 10,
      note: "Легкий старт",
    });
    expect(
      JSON.parse(localStorage.getItem("workout-planner-v1")!).state.items,
    ).toHaveLength(1);
  });
  it("edits the selected item while preserving its identity and completion history", async () => {
    usePlannerStore
      .getState()
      .add({
        exerciseId: "squat",
        exerciseName: "Squat",
        day: "Пн",
        sets: 3,
        reps: 10,
        note: "",
      });
    const id = usePlannerStore.getState().items[0].id;
    usePlannerStore.getState().toggle(id);
    const item = usePlannerStore.getState().items[0];
    const user = userEvent.setup();
    const close = vi.fn();
    mount(<PlanDialog item={item} onClose={close} onSuccess={vi.fn()} />);
    const reps = screen.getByRole("spinbutton", { name: "Повторення" });
    await user.clear(reps);
    await user.type(reps, "15");
    await user.click(
      screen.getByRole("button", { name: "Зберегти" }),
    );
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(usePlannerStore.getState().items).toHaveLength(1);
    expect(usePlannerStore.getState().items[0]).toMatchObject({
      id,
      completed: true,
      reps: 15,
    });
    expect(usePlannerStore.getState().history[0].reps).toBe(10);
  });
  it("keeps the form open and shows a save failure", async () => {
    vi.spyOn(usePlannerStore.getState(), "add").mockImplementation(() => {
      throw new Error("Сховище недоступне");
    });
    const user = userEvent.setup();
    const close = vi.fn();
    mount(
      <PlanDialog
        id="squat"
        name="Squat"
        onClose={close}
        onSuccess={vi.fn()}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Зберегти" }),
    );
    expect(await screen.findByText("Сховище недоступне")).toBeInTheDocument();
    expect(close).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Зберегти" }),
    ).toBeEnabled();
  });
  it("Cancel and native cancel event close without changing the plan", async () => {
    const close = vi.fn();
    mount(
      <PlanDialog
        id="squat"
        name="Squat"
        onClose={close}
        onSuccess={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Скасувати" }));
    fireEvent(
      screen.getByRole("dialog"),
      new Event("cancel", { cancelable: true }),
    );
    expect(close).toHaveBeenCalledTimes(2);
    expect(usePlannerStore.getState().items).toHaveLength(0);
  });
});
describe("Settings", () => {
  it("validates a name and saves valid preferences with feedback", async () => {
    const user = userEvent.setup();
    mount(<Settings />);
    const name = screen.getByRole("textbox", {
      name: "Як до тебе звертатися?",
    });
    await user.clear(name);
    await user.click(
      screen.getByRole("button", { name: "Зберегти налаштування" }),
    );
    expect(
      await screen.findByText("Введіть щонайменше 2 символи"),
    ).toBeInTheDocument();
    expect(usePlannerStore.getState().preferences.name).toBe("Спортсмен");
    await user.type(name, "Олена");
    await user.click(
      screen.getByRole("button", { name: "Зберегти налаштування" }),
    );
    expect(
      await screen.findByText("Налаштування збережено."),
    ).toBeInTheDocument();
    expect(usePlannerStore.getState().preferences.name).toBe("Олена");
  });
});
