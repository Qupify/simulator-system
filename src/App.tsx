import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.tsx";
import { JoinPage } from "./pages/JoinPage.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { LessonPage, ModulePage, TutorialsPage } from "./pages/LearnPages.tsx";
import { BriefingPage, PracticePage } from "./pages/PracticePages.tsx";
import { CallPage } from "./pages/CallPage.tsx";
import { ScorePage } from "./pages/ScorePage.tsx";
import { Shell } from "./shell.tsx";
import { ManagerPage, ManagerTraineePage } from "./pages/ManagerPage.tsx";
import { LiveHome, LiveMissionPage } from "./pages/LivePage.tsx";
import { ProgressPage } from "./pages/ProgressPage.tsx";
import { SandboxHome, SandboxWorkspace } from "./pages/SandboxPage.tsx";
import { TeamPage, TraineePage } from "./pages/TeamPage.tsx";

function Floor() {
  const auth = useAuth();
  if (auth.status === "loading") {
    return (
      <div className="gate">
        <p className="loading">Opening the floor…</p>
      </div>
    );
  }
  if (auth.status === "error") {
    return (
      <div className="gate">
        <h1>The floor didn’t open.</h1>
        <p className="error">{auth.message}</p>
      </div>
    );
  }
  if (auth.status === "anon") return <Navigate to="/join" replace />;
  return (
    <Shell trainee={auth.trainee} onLogout={auth.logout}>
      <Outlet />
    </Shell>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/join" element={<JoinPage />} />
      <Route element={<Floor />}>
        <Route index element={<HomePage />} />
        <Route path="learn" element={<TutorialsPage />} />
        <Route path="learn/:moduleId" element={<ModulePage />} />
        <Route path="learn/:moduleId/lessons/:lessonId" element={<LessonPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="practice/:scenarioId" element={<BriefingPage />} />
        <Route path="calls/:simulationId" element={<CallPage />} />
        <Route path="calls/:simulationId/score" element={<ScorePage />} />
        <Route path="live" element={<LiveHome />} />
        <Route path="live/:missionId" element={<LiveMissionPage />} />
        <Route path="sandbox" element={<SandboxHome />} />
        <Route path="sandbox/:area" element={<SandboxWorkspace />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="manage" element={<ManagerPage />} />
        <Route path="manage/:traineeId" element={<ManagerTraineePage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="team/:traineeId" element={<TraineePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
