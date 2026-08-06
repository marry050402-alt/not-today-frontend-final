import { useNavigate } from "react-router-dom";

function MainPage() {
  const navigate = useNavigate();

  return (
    <main className="page">
      <section>
        <p className="label">NOT TODAY</p>
        <h1>오늘도 나를 위한 선택을 시작해 볼까요?</h1>

        <p className="description">
          오늘의 상태를 알려주시면 맞춤 관리 방법을 추천해 드립니다.
        </p>
      </section>

      <section className="main-menu">
        <button
          className="start-button"
          type="button"
          onClick={() => navigate("/question")}
        >
          오늘의 질문 시작하기
        </button>

        <button
          className="skip-button"
          type="button"
          onClick={() => navigate("/")}
        >
          처음 화면으로 돌아가기
        </button>
      </section>
    </main>
  );
}

export default MainPage;