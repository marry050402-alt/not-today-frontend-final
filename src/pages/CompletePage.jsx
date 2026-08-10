import { useNavigate } from "react-router-dom";
import "./CompletePage.css";

function CompletePage() {
  const navigate = useNavigate();

  return (
    <main className="complete-page">
      {/* 배경 장식 */}
      <span className="complete-decoration heart">♡</span>

      <svg
        className="complete-decoration drop"
        viewBox="0 0 60 76"
        aria-hidden="true"
      >
        <path d="M30 4C30 4 7 32 7 48C7 61 17 71 30 71C43 71 53 61 53 48C53 32 30 4 30 4Z" />
      </svg>

      <svg
        className="complete-decoration heartbeat"
        viewBox="0 0 120 55"
        aria-hidden="true"
      >
        <path d="M2 30H31L41 13L54 45L66 23L75 30H118" />
      </svg>

      <section className="complete-content">
        <div className="complete-icon" aria-hidden="true">
          <span>✓</span>
        </div>

        <h1>모두 완료했어요!</h1>

        <p>
          입력한 정보를 바탕으로
          <br />
          나에게 맞는 관리를 추천해드릴게요.
        </p>
      </section>

      <button
        className="complete-home-button"
        type="button"
        onClick={() => navigate("/main")}
      >
        홈으로 가기
      </button>
    </main>
  );
}

export default CompletePage;