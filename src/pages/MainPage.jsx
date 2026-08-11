import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MainPage.css";

import energyBefore from "../assets/characters/energy-before.png";
import energy20 from "../assets/characters/energy-20.png";
import energy40 from "../assets/characters/energy-40.png";
import energy60 from "../assets/characters/energy-60.png";
import energy80 from "../assets/characters/energy-80.png";
import energy100 from "../assets/characters/energy-100.png";

const CHARACTER_IMAGES = {
  20: energy20,
  40: energy40,
  60: energy60,
  80: energy80,
  100: energy100,
};

const NAV_ITEMS = [
  {
    label: "홈",
    icon: "/icons/home-01.svg",
    path: "/main",
  },
  {
    label: "진단",
    icon: "/icons/note.svg",
    path: "/diagnosis",
  },
  {
    label: "루트",
    icon: "/icons/plant-04.svg",
    path: "/route",
  },
  {
    label: "리포트",
    icon: "/icons/align-bottom.svg",
    path: "/report",
  },
  {
    label: "마이",
    icon: "/icons/user-02.svg",
    path: "/my",
  },
];

function getSavedDiagnosis() {
  try {
    const savedResult = localStorage.getItem(
      "dailyDiagnosisResult"
    );

    if (!savedResult) {
      return null;
    }

    return JSON.parse(savedResult);
  } catch (error) {
    console.error(
      "저장된 진단 결과를 불러오지 못했습니다.",
      error
    );

    return null;
  }
}

function normalizeEnergyPercent(value) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return 20;
  }

  if (numberValue <= 20) return 20;
  if (numberValue <= 40) return 40;
  if (numberValue <= 60) return 60;
  if (numberValue <= 80) return 80;

  return 100;
}

function getEnergyMessage(energyPercent) {
  if (energyPercent <= 20) {
    return (
      "오늘은 에너지가 많이 부족해요.\n" +
      "무리하지 말고 꼭 필요한 관리만 해봐요."
    );
  }

  if (energyPercent <= 40) {
    return (
      "오늘은 가볍게 시작하는 게 좋아요.\n" +
      "부담 없는 관리부터 천천히 해봐요."
    );
  }

  if (energyPercent <= 60) {
    return (
      "적당한 에너지가 있는 하루예요.\n" +
      "지금 컨디션에 맞는 관리를 추천할게요."
    );
  }

  if (energyPercent <= 80) {
    return (
      "오늘 컨디션이 꽤 좋아 보여요.\n" +
      "조금 더 알찬 관리를 해봐도 좋아요."
    );
  }

  return (
    "오늘은 에너지가 가득한 날이에요!\n" +
    "하고 싶었던 관리를 시작해 봐요."
  );
}

function normalizeList(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }

      return (
        item?.title ||
        item?.name ||
        item?.content ||
        ""
      );
    })
    .filter(Boolean);
}

function BottomNavigation({ currentPath, navigate }) {
  return (
    <nav
      className="bottom-navigation"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const active = currentPath === item.path;

        return (
          <button
            className={
              active ? "nav-item active" : "nav-item"
            }
            key={item.label}
            type="button"
            onClick={() => navigate(item.path)}
          >
            <img
              className="nav-icon"
              src={item.icon}
              alt=""
              aria-hidden="true"
            />

            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function RecommendationSection({
  type,
  title,
  description,
  items,
}) {
  const isToday = type === "today";

  return (
    <section className="recommend-section">
      <div
        className={
          isToday
            ? "recommend-title today-title"
            : "recommend-title not-today-title"
        }
      >
        <img
          className="recommend-status-icon"
          src={
            isToday
              ? "/icons/circle-check.svg"
              : "/icons/cancle-circle.svg"
          }
          alt=""
          aria-hidden="true"
        />

        <div>
          <strong>{title}</strong>
          <small>{description}</small>
        </div>
      </div>

      {items.length > 0 ? (
        <ul
          className={
            isToday
              ? "recommend-list today-list"
              : "recommend-list not-today-list"
          }
        >
          {items.map((item, index) => (
            <li key={`${item}-${index}`}>
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <div
          className={
            isToday
              ? "recommend-empty today-empty"
              : "recommend-empty not-today-empty"
          }
        >
          {isToday
            ? "오늘의 진단을 완료하면 추천 관리가 표시돼요."
            : "오늘의 진단을 완료하면 쉬어도 되는 관리가 표시돼요."}
        </div>
      )}
    </section>
  );
}

function MainPage() {
  const navigate = useNavigate();

  const [diagnosisResult, setDiagnosisResult] =
    useState(null);

  useEffect(() => {
    setDiagnosisResult(getSavedDiagnosis());
  }, []);

  const diagnosed = Boolean(diagnosisResult);

  const energyPercent = diagnosed
    ? normalizeEnergyPercent(
        diagnosisResult.energyPercent ??
          diagnosisResult.energy ??
          diagnosisResult.score
      )
    : 0;

  const characterImage = diagnosed
    ? CHARACTER_IMAGES[energyPercent]
    : energyBefore;

  const todayItems = normalizeList(
    diagnosisResult?.todayRecommendations ??
      diagnosisResult?.today ??
      diagnosisResult?.todayItems
  );

  const notTodayItems = normalizeList(
    diagnosisResult?.notTodayRecommendations ??
      diagnosisResult?.notToday ??
      diagnosisResult?.notTodayItems
  );

  const energyMessage = diagnosed
    ? diagnosisResult.message ||
      getEnergyMessage(energyPercent)
    : "아직 오늘의 에너지를 확인하지 않았어요.\n" +
      "간단한 진단으로 오늘의 관리 루트를 만나보세요.";

  const messageLines = energyMessage.split("\n");

  return (
    <main className="main-page">
      <div
        className="main-background-circle main-circle-one"
        aria-hidden="true"
      />

      <div
        className="main-background-circle main-circle-two"
        aria-hidden="true"
      />

      <div
        className="main-background-line"
        aria-hidden="true"
      />

      <section className="main-top">
        <h1 className="main-logo">Not Today</h1>

        <div className="energy-heading">
          <img
            src="/icons/battery-eco-charging.svg"
            alt=""
            aria-hidden="true"
          />

          <span>오늘의 에너지</span>
        </div>

        {diagnosed ? (
          <div className="energy-result">
            <p className="energy-question">
              오늘 나의 에너지는
            </p>

            <div className="energy-percent">
              <strong>{energyPercent}</strong>
              <span>%</span>
            </div>
          </div>
        ) : (
          <p className="energy-question">
            오늘의 에너지를
            <br />
            측정 해볼까요?
          </p>
        )}

        <img
          className={
            diagnosed
              ? "energy-character diagnosed"
              : "energy-character before"
          }
          src={characterImage}
          alt={
            diagnosed
              ? `오늘의 에너지 ${energyPercent}% 캐릭터`
              : "오늘의 진단을 기다리는 캐릭터"
          }
        />
      </section>

      <section className="energy-message">
        <span
          className="message-quote left"
          aria-hidden="true"
        >
          “
        </span>

        <p>
          {messageLines.map((line, index) => (
            <span key={`${line}-${index}`}>
              {line}

              {index < messageLines.length - 1 && (
                <br />
              )}
            </span>
          ))}
        </p>

        <span
          className="message-quote right"
          aria-hidden="true"
        >
          ”
        </span>
      </section>

      {diagnosed ? (
        <section className="recommend-card">
          <RecommendationSection
            type="today"
            title="Today"
            description="오늘 하면 좋은 관리예요."
            items={todayItems}
          />

          <RecommendationSection
            type="not-today"
            title="Not Today"
            description="오늘은 잠시 쉬어가도 괜찮아요."
            items={notTodayItems}
          />

          <button
            className="recommend-more"
            type="button"
            onClick={() => navigate("/route")}
          >
            내 루트 자세히 보기
            <span aria-hidden="true"> ›</span>
          </button>
        </section>
      ) : (
        <button
          className="diagnosis-start-button"
          type="button"
          onClick={() => navigate("/diagnosis")}
        >
          오늘의 진단 시작하기
        </button>
      )}

      <BottomNavigation
        currentPath="/main"
        navigate={navigate}
      />
    </main>
  );
}

export default MainPage;