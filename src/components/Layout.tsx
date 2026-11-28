import { useEffect } from "react";
import { NavLink, Outlet, Link } from "react-router";
import { usePlannerStore } from "../store/plannerStore";
import "./Layout.scss";
export function Layout() {
  const theme = usePlannerStore((s) => s.theme);
  const toggle = usePlannerStore((s) => s.toggleTheme);
  const count = usePlannerStore((s) => s.items.length);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <>
      <header className="layout__header">
        <Link className="layout__brand" to="/">
          <span>↗</span> workout<span className="layout__brand-dot">.</span>
        </Link>
        <nav aria-label="Головна навігація">
          <NavLink to="/" end>
            Огляд
          </NavLink>
          <NavLink to="/exercises">Каталог</NavLink>
          <NavLink to="/muscles">М’язи</NavLink>
          <NavLink to="/plan">
            Мій план <small>{count}</small>
          </NavLink>
        </nav>
        <div className="layout__tools">
          <button aria-label="Змінити тему" onClick={toggle}>
            {theme === "light" ? "☾" : "☀"}
          </button>
          <Link to="/settings" aria-label="Налаштування">
            ⚙
          </Link>
        </div>
      </header>
      <main className="layout__main">
        <Outlet />
      </main>
      <footer className="layout__footer">
        <span>WORKOUT PLANNER · Рухайся у своєму ритмі</span>
        <span>
          Дані:{" "}
          <a href="https://github.com/yuhonas/free-exercise-db">
            Free Exercise DB
          </a>{" "}
          · <a href="https://github.com/wger-project/wger">wger</a>
        </span>
      </footer>
    </>
  );
}
