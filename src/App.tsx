import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route, Link } from "react-router";
import { Layout } from "./components/Layout";
import { Feedback } from "./components/Feedback";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Catalog = lazy(() => import("./pages/Catalog"));
const Details = lazy(() => import("./pages/ExerciseDetails"));
const Plan = lazy(() => import("./pages/Plan"));
const Muscles = lazy(() => import("./pages/Muscles"));
const Settings = lazy(() => import("./pages/Settings"));
export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<Feedback title="Відкриваємо сторінку…" />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="exercises" element={<Catalog />} />
            <Route path="exercises/:id" element={<Details />} />
            <Route path="plan" element={<Plan />} />
            <Route path="muscles" element={<Muscles />} />
            <Route path="settings" element={<Settings />} />
            <Route
              path="*"
              element={
                <>
                  <Feedback title="Сторінку не знайдено" />
                  <Link to="/">На головну</Link>
                </>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
