import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.tsx";
import { JoinPage } from "./pages/JoinPage.tsx";
import { BriefingPage, PracticePage } from "./pages/PracticePages.tsx";
import { CallPage } from "./pages/CallPage.tsx";
import { ScorePage } from "./pages/ScorePage.tsx";
import { Shell } from "./shell.tsx";
import { ManagerPage, ManagerTraineePage } from "./pages/ManagerPage.tsx";
import { CourseHome, CourseLessonPage, CourseQuizPage } from "./pages/CoursePage.tsx";
import {
  RepAcademyCourse,
  RepAcademyCourseExam,
  RepAcademyCourseScorecard,
  RepAcademyExam,
  RepAcademyHome,
  RepAcademyLesson,
  RepAcademyPracticeCall,
  RepAcademyPracticeHome,
  RepAcademyScorecard,
} from "./pages/RepAcademyPages.tsx";
import { LiveHome, LiveMissionPage } from "./pages/LivePage.tsx";
import { ProgressPage } from "./pages/ProgressPage.tsx";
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
        <Route index element={<Navigate to="/practice" replace />} />
        <Route path="floor" element={<Navigate to="/practice" replace />} />
        <Route path="learn" element={<Navigate to="/practice" replace />} />
        <Route path="learn/*" element={<Navigate to="/practice" replace />} />
        <Route path="sandbox" element={<Navigate to="/practice" replace />} />
        <Route path="sandbox/*" element={<Navigate to="/practice" replace />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="practice/:scenarioId" element={<BriefingPage />} />
        <Route path="calls/:simulationId" element={<CallPage />} />
        <Route path="calls/:simulationId/score" element={<ScorePage />} />
        <Route path="live" element={<LiveHome />} />
        <Route path="live/:missionId" element={<LiveMissionPage />} />
        <Route path="course" element={<CourseHome />} />
        <Route path="course/academy" element={<RepAcademyHome />} />
        <Route path="course/academy/exam" element={<RepAcademyExam />} />
        <Route path="course/academy/scorecard" element={<RepAcademyScorecard />} />
        <Route path="course/academy/:courseId/exam" element={<RepAcademyCourseExam />} />
        <Route path="course/academy/:courseId/practice" element={<RepAcademyPracticeHome />} />
        <Route path="course/academy/:courseId/practice/:callId" element={<RepAcademyPracticeCall />} />
        <Route path="course/academy/:courseId/scorecard" element={<RepAcademyCourseScorecard />} />
        <Route path="course/academy/:courseId" element={<RepAcademyCourse />} />
        <Route path="course/academy/:courseId/:lessonId" element={<RepAcademyLesson />} />
        <Route path="course/:moduleId" element={<CourseHome />} />
        <Route path="course/:moduleId/quiz" element={<CourseQuizPage />} />
        <Route path="course/:moduleId/:lessonId" element={<CourseLessonPage />} />
        <Route path="course/*" element={<CourseHome />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="manage" element={<ManagerPage />} />
        <Route path="manage/:traineeId" element={<ManagerTraineePage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="team/:traineeId" element={<TraineePage />} />
        <Route path="*" element={<Navigate to="/practice" replace />} />
      </Route>
    </Routes>
  );
}
