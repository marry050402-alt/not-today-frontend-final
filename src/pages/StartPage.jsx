import { useNavigate } from "react-router-dom";
import "./StartPage.css";

function StartPage() {
  const navigate = useNavigate();

  return (
    <main className="start-page">
      <section className="start-container">
        <div className="start-heart" aria-hidden="true" />
        <div className="start-leaf" aria-hidden="true" />

        <svg
          className="start-pulse"
          viewBox="0 0 320 150"
          aria-hidden="true"
        >
          <polyline points="0,90 62,98 105,25 125,115 155,118 185,65 205,125 250,130 280,65 320,75" />
        </svg>

        <div className="start-brand">
          <h1>Not Today</h1>

          <p>
            오늘의 컨디션에 맞는 <strong>웰니스</strong>를 추천합니다.
          </p>
        </div>

        <div className="start-menu">
          <button
            className="login-start-button"
            type="button"
            onClick={() => navigate("/login")}
          >
            로그인하기
          </button>

          <button
            className="signup-start-button"
            type="button"
            onClick={() => navigate("/signup")}
          >
            처음 시작하기
          </button>
        </div>
      </section>
    </main>
  );
}

export default StartPage;