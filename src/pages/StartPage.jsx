import { useNavigate } from "react-router-dom";

import backgroundHeart from "../assets/auth/auth-background-heart.svg";
import backgroundDrop from "../assets/auth/auth-background-drop.svg";
import backgroundPulse from "../assets/auth/auth-background-pulse.svg";

import "./StartPage.css";

function StartPage() {
  const navigate = useNavigate();

  return (
    <main className="start-page">
      <section className="start-container">
        <img
          className="start-background-image start-background-heart"
          src={backgroundHeart}
          alt=""
          aria-hidden="true"
        />

        <img
          className="start-background-image start-background-drop"
          src={backgroundDrop}
          alt=""
          aria-hidden="true"
        />

        <img
          className="start-background-image start-background-pulse"
          src={backgroundPulse}
          alt=""
          aria-hidden="true"
        />

        <div className="start-brand">
          <h1>Not Today</h1>

          <p>
            오늘의 컨디션에 맞는{" "}
            <strong>웰니스</strong>를 추천합니다.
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