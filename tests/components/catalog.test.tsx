import { it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Catalog from "../../src/pages/Catalog";
function Location() {
  const location = useLocation();
  return <output data-testid="location">{location.search}</output>;
}
it("equipment filter uses URL, resets pagination and combines with empty search", async () => {
  const client = new QueryClient();
  const base = {
    level: "beginner",
    primaryMuscles: ["quadriceps"],
    secondaryMuscles: [],
    instructions: [],
    images: [],
    category: "strength",
  };
  client.setQueryData(
    ["exercises"],
    [
      { ...base, id: "bar", name: "Barbell Squat", equipment: "barbell" },
      { ...base, id: "body", name: "Bodyweight Squat", equipment: "body only" },
    ],
  );
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/exercises?page=2"]}>
        <Catalog />
        <Location />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  await user.selectOptions(
    screen.getByRole("combobox", { name: "Обладнання" }),
    "barbell",
  );
  await waitFor(() =>
    expect(screen.getByTestId("location")).toHaveTextContent(
      "equipment=barbell",
    ),
  );
  expect(screen.getByTestId("location")).not.toHaveTextContent("page=");
  expect(
    screen.getByRole("heading", { name: "Barbell Squat" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Bodyweight Squat" }),
  ).not.toBeInTheDocument();
  await user.type(screen.getByRole("textbox", { name: "Пошук" }), "No match");
  expect(
    await screen.findByRole("heading", { name: "Нічого не знайдено" }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Скинути фільтри" }));
  expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
});
