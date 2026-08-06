import { useNavigate } from "react-router-dom";

function StartPage() {
  const navigate = useNavigate();

  return (
    <main className="page">
      <section>
        <p className="label">NOT TODAY</p>
        <h1>오늘의 나에게 필요한 관리를 찾아보세요.</h1>

        <p className="description">
          로그인하거나 새로 가입하여 맞춤 질문을 시작해 주세요.
        </p>
      </section>

      <section className="main-menu">
        <button
          className="start-button"
          type="button"
          onClick={() => navigate("/login")}
        >
          기존 사용자
        </button>

        <button
          className="skip-button"
          type="button"
          onClick={() => navigate("/signup")}
        >
          신규 사용자
        </button>

        <button
          className="main-button"
          type="button"
          onClick={() => navigate("/main")}
        >
          로그인과 질문 건너뛰기
        </button>
      </section>
    </main>
  );
}

export default StartPage;