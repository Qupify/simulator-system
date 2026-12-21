import { NavLink, useLocation } from "react-router-dom";
import type { Trainee } from "./api.ts";
import { initials } from "./api.ts";

const links = [
  { to: "/practice", label: "Role-play", end: false },
  { to: "/live", label: "Live GHL", end: false },
  { to: "/course", label: "Course", end: false },
  { to: "/progress", label: "Progress", end: false },
  { to: "/team", label: "Team", end: false },
  { to: "/manage", label: "Manager", end: false },
];

export function Shell({
  trainee,
  onLogout,
  children,
}: {
  trainee: Trainee;
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const course = location.pathname === "/course" || location.pathname.startsWith("/course/");
  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="chrome">
        <div className="chrome-inner">
          <div className="brand">
            <span className="mark" aria-hidden="true">
              LP
            </span>
            <span>
              <strong>Sales Simulator</strong>
              <small>LoyaltyPower7</small>
            </span>
          </div>
          <div className="who">
            <span className="avatar" aria-hidden="true">
              {initials(trainee.name)}
            </span>
            <span className="who-name">
              {trainee.name}
              {trainee.roleLabel ? <small data-testid="trainee-role">{trainee.roleLabel}</small> : null}
            </span>
            <button type="button" className="text-button" onClick={() => void onLogout()}>
              Sign out
            </button>
          </div>
        </div>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => (isActive ? "active" : undefined)}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="content" className={course ? "page page-course" : "page"}>
        {children}
      </main>
      <footer className="foot">
        Internal training for LoyaltyPower7. Prospects are simulated. Don’t paste real client data into a practice call.
      </footer>
    </div>
  );
}

export function Gate({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="gate">
      <p className="eyebrow">LoyaltyPower7</p>
      <h1>{title}</h1>
      {children}
    </div>
  );
}
