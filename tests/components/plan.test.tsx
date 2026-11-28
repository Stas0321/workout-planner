import { it, expect } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Plan from "../../src/pages/Plan";
import { usePlannerStore } from "../../src/store/plannerStore";
it("a new cycle preserves history and deleting the plan keeps completed workouts", async () => {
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
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Plan />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  const history = screen.getByRole("region", { name: "Історія виконання" });
  await user.click(screen.getByRole("checkbox", { name: "Виконано: Squat" }));
  await waitFor(() =>
    expect(
      within(history).getByText("Виконань: 1 · Повторень: 30"),
    ).toBeInTheDocument(),
  );
  await user.click(screen.getByRole("button", { name: "Почати новий цикл" }));
  await user.click(
    screen.getByRole("button", { name: "Підтвердити новий цикл" }),
  );
  await waitFor(() => expect(screen.getByRole("checkbox")).not.toBeChecked());
  expect(
    within(history).getByText("Виконань: 1 · Повторень: 30"),
  ).toBeInTheDocument();
  await user.click(
    screen.getByRole("button", { name: "Видалити" }),
  );
  await user.click(
    screen.getByRole("button", { name: "Підтвердити" }),
  );
  expect(
    await screen.findByRole("heading", { name: "Почни з першого руху" }),
  ).toBeInTheDocument();
  expect(within(history).getByText("Squat")).toBeInTheDocument();
});
