import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import StartPage from "./pages/StartPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import QuestionPage from "./pages/QuestionPage.jsx";
import CompletePage from "./pages/CompletePage.jsx";
import MainPage from "./pages/MainPage.jsx";
import DiagnosisPage from "./pages/DiagnosisPage.jsx";
import DailyCheckPage from "./pages/DailyCheckPage.jsx";
import RoutePage from "./pages/RoutePage.jsx";
import BeautyRoutePage from "./pages/BeautyRoutePage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import MyPage from "./pages/MyPage.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<StartPage />}
        />

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/signup"
          element={<SignupPage />}
        />

        <Route
          path="/question"
          element={<QuestionPage />}
        />

        <Route
          path="/questions"
          element={<QuestionPage />}
        />

        <Route
          path="/complete"
          element={<CompletePage />}
        />

        <Route
          path="/main"
          element={<MainPage />}
        />

        <Route
          path="/diagnosis"
          element={<DiagnosisPage />}
        />

        <Route
          path="/daily-check"
          element={<DailyCheckPage />}
        />

        <Route
          path="/route"
          element={<RoutePage />}
        />

        <Route
          path="/beauty-route"
          element={<BeautyRoutePage />}
        />

        <Route
          path="/report"
          element={<ReportPage />}
        />

        <Route
          path="/my"
          element={<MyPage />}
        />

        {/* 등록되지 않은 주소는 시작 화면으로 이동합니다. */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;