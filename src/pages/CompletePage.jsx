import { useNavigate } from "react-router-dom";
import "./CompletePage.css";

function CompletePage() {
  const navigate = useNavigate();

  return (
    <main className="complete-page">
      <img
        className="complete-decoration complete-heart"
        src="/icons/completion-heart.svg"
        alt=""
        aria-hidden="true"
      />

      <img
        className="complete-decoration complete-drop"
        src="/icons/completion-drop.svg"
        alt=""
        aria-hidden="true"
      />

      <img
        className="complete-decoration complete-pulse"
        src="/icons/completion-pulse.svg"
        alt=""
        aria-hidden="true"
      />

      <section className="complete-content">
        <h1>모두 완료했어요!</h1>

        <p>
          입력하신 정보를 바탕으로
          <br />
          나에게 딱 맞는 Today와
          <br />
          Not Today를 추천해드릴게요.
        </p>
      </section>

      <button
        className="complete-home-button"
        type="button"
        onClick={() => navigate("/main", { replace: true })}
      >
        홈으로 가기
      </button>
    </main>
  );
}

export default CompletePage;