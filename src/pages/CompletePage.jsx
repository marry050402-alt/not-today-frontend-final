import { useNavigate } from "react-router-dom";
import "./CompletePage.css";

function CompletePage() {
  const navigate = useNavigate();

  return (
    <main className="complete-page">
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