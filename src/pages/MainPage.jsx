import { useNavigate } from "react-router-dom";
import "./MainPage.css";

import energyBefore from "../assets/characters/energy-before.png";
import energy20 from "../assets/characters/energy-20.png";
import energy40 from "../assets/characters/energy-40.png";
import energy60 from "../assets/characters/energy-60.png";
import energy80 from "../assets/characters/energy-80.png";
import energy100 from "../assets/characters/energy-100.png";

const ENERGY_STAGES = [
  {
    max: 20,
    character: energy20,
  },
  {
    max: 40,
    character: energy40,
  },
  {
    max: 60,
    character: energy60,
  },
  {
    max: 80,
    character: energy80,
  },
  {
    max: 100,
    character: energy100,
  },
];

const TODAY_ITEMS = [
  "가벼운 스트레칭",
  "물 1L 마시기",
  "12시 이전 취침",
];

const NOT_TODAY_ITEMS = [
  "고강도 운동",
  "각질 제거",
  "새로운 화장품 테스트",
];

function getEnergyCharacter(percent) {
  const stage = ENERGY_STAGES.find((item) => percent <= item.max);
  return stage?.character || energy100;
}

function MainPage() {
  const navigate = useNavigate();

  /*
   * 진단 결과가 저장되면 아래와 같이 사용하면 돼.
   * localStorage.setItem("energyPercent", "60");
   *
   * 아직 진단하지 않았다면 저장된 값이 없어서 진단 전 화면이 나와.
   */
  const savedEnergy = localStorage.getItem("energyPercent");
  const energyPercent = savedEnergy ? Number(savedEnergy) : null;
  const hasDiagnosis = energyPercent !== null && !Number.isNaN(energyPercent);

  const characterImage = hasDiagnosis
    ? getEnergyCharacter(energyPercent)
    : energyBefore;

  function startDiagnosis() {
    navigate("/diagnosis");
  }

  return (
    <main className="main-page">
      <div className="main-background-circle main-circle-one" />
      <div className="main-background-circle main-circle-two" />
      <div className="main-background-line" />

      <section className="main-top">
        <h1 className="main-logo">Not Today</h1>

        <div className="energy-heading">
          <span className="energy-leaf" aria-hidden="true">
            ♧
          </span>
          <span>오늘의 에너지</span>
        </div>

        {hasDiagnosis ? (
          <div className="energy-percent">
            <strong>{energyPercent}</strong>
            <span>%</span>
          </div>
        ) : (
          <h2 className="energy-question">
            오늘의 에너지를
            <br />
            측정 해볼까요?
          </h2>
        )}

        <img
          className={
            hasDiagnosis
              ? "energy-character diagnosed"
              : "energy-character before"
          }
          src={characterImage}
          alt={
            hasDiagnosis
              ? `에너지 ${energyPercent}% 캐릭터`
              : "진단 전 캐릭터"
          }
        />
      </section>

      <section className="energy-message">
        <span className="message-quote left">“</span>

        {hasDiagnosis ? (
          <p>
            오늘은 충분히 쉬어도
            <br />
            내일의 내가 더 좋아질 거예요
          </p>
        ) : (
          <p>
            간단한 질문으로
            <br />
            당신의 컨디션을 분석해드려요!
          </p>
        )}

        <span className="message-quote right">”</span>
      </section>

      <section className="recommend-card">
        <div className="recommend-section">
          <div className="recommend-title today-title">
            <span className="recommend-status check">✓</span>

            <div>
              <strong>Today</strong>
              <small>오늘 필요한 것</small>
            </div>
          </div>

          {hasDiagnosis ? (
            <ul className="recommend-list today-list">
              {TODAY_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <div className="recommend-empty today-empty">
              오늘의 진단으로 맞춤 추천을 받아보세요
            </div>
          )}
        </div>

        <div className="recommend-section not-today-section">
          <div className="recommend-title not-today-title">
            <span className="recommend-status cross">×</span>

            <div>
              <strong>Not Today</strong>
              <small>오늘은 미뤄도 되는 것</small>
            </div>
          </div>

          {hasDiagnosis ? (
            <ul className="recommend-list not-today-list">
              {NOT_TODAY_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <div className="recommend-empty not-today-empty">
              오늘의 진단으로 맞춤 추천을 받아보세요
            </div>
          )}
        </div>

        {hasDiagnosis && (
          <button
            className="recommend-more"
            type="button"
            onClick={() => navigate("/recommend")}
          >
            전체보기
          </button>
        )}
      </section>

      {!hasDiagnosis && (
        <button
          className="diagnosis-start-button"
          type="button"
          onClick={startDiagnosis}
        >
          오늘의 진단 시작하기
        </button>
      )}

      <nav className="bottom-navigation">
        <button className="nav-item active" type="button">
          <span className="nav-icon">⌂</span>
          <span>홈</span>
        </button>

        <button
          className="nav-item"
          type="button"
          onClick={() => navigate("/diagnosis")}
        >
          <span className="nav-icon">▱</span>
          <span>진단</span>
        </button>

        <button
          className="nav-item"
          type="button"
          onClick={() => navigate("/routine")}
        >
          <span className="nav-icon">♧</span>
          <span>루트</span>
        </button>

        <button
          className="nav-item"
          type="button"
          onClick={() => navigate("/report")}
        >
          <span className="nav-icon">▥</span>
          <span>리포트</span>
        </button>

        <button
          className="nav-item"
          type="button"
          onClick={() => navigate("/mypage")}
        >
          <span className="nav-icon">♙</span>
          <span>마이</span>
        </button>
      </nav>
    </main>
  );
}

export default MainPage;