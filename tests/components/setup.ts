import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { usePlannerStore } from "../../src/store/plannerStore";
Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
  configurable: true,
  value: function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  },
});
beforeEach(() => {
  localStorage.clear();
  usePlannerStore.setState({
    items: [],
    history: [],
    preferences: { name: "Спортсмен", goal: "Загальна форма", weeklyTarget: 3 },
    theme: "light",
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
