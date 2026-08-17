import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import energyLevel1 from "../assets/route/energy-level-1.png";
import energyLevel2 from "../assets/route/energy-level-2.png";
import energyLevel3 from "../assets/route/energy-level-3.png";
import energyLevel4 from "../assets/route/energy-level-4.png";
import energyLevel5 from "../assets/route/energy-level-5.png";
import beautyRouteImage from "../assets/route/beauty-route.png";
import routeBefore from "../assets/route/route-before.png";
import todayIcon from "../assets/route/circle-check.svg";
import notTodayIcon from "../assets/route/cancel-circle.svg";
import aiBookIcon from "../assets/route/ai-book.png";
import { getTodayAnalysis } from "../api/diagnosis.js";

import "./RoutePage.css";

const ENERGY_IMAGES = {
  VERY_LOW: energyLevel1,
  LOW: energyLevel2,
  NORMAL: energyLevel3,
  HIGH: energyLevel4,
  VERY_HIGH: energyLevel5,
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

function getEnergyImage(energyScore) {
  const score = Number(energyScore ?? 0);

  if (score <= 20) {
    return energyLevel1;
  }

  if (score <= 40) {
    return energyLevel2;
  }

  if (score <= 60) {
    return energyLevel3;
  }

  if (score <= 80) {
    return energyLevel4;
  }

  return energyLevel5;
}

function getEnergyText(energyLevel) {
  const textByLevel = {
    VERY_LOW: "오늘은 휴식이 필요해요",
    LOW: "오늘은 조금 지쳐 있어요",
    NORMAL: "오늘은 보통이에요",
    HIGH: "오늘은 컨디션이 좋아요",
    VERY_HIGH: "오늘은 에너지가 넘쳐요",
  };

  return textByLevel[energyLevel] || "오늘은 보통이에요";
}

function normalizeRecommendation(item, index) {
  if (typeof item === "string") {
    return {
      title: item,
      description: "",
    };
  }

  return {
    title:
      item?.title ||
      item?.name ||
      item?.action ||
      `추천 관리 ${index + 1}`,
    description:
      item?.description ||
      item?.reason ||
      item?.detail ||
      "",
  };
}

function RecommendationList({
  type,
  title,
  subtitle,
  items,
}) {
  return (
    <section className={`route-list-card ${type}`}>
      <header className="route-list-header">
        <img
          className="route-list-symbol"
          src={
            type === "avoid"
              ? "/icons/cancel-circle.svg"
              : "/icons/circle-check.svg"
          }
          alt=""
          aria-hidden="true"
        />

        <div>
          <h4>{title}</h4>
          <p>{subtitle}</p>
        </div>

        <span className="route-list-count">
          {items.length}개
        </span>
      </header>

      <div className="route-list-divider" />

      <ul>
        {items.map((item, index) => (
          <li key={`${item.title}-${index}`}>
            <span className="route-list-bullet">
              •
            </span>

            <div>
              <strong>{item.title}</strong>

              {item.description && (
                <p>{item.description}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BottomNavigation({ navigate }) {
  return (
    <nav
      className="route-bottom-navigation"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.path === "/route";

        return (
          <button
            key={item.label}
            className={
              active
                ? "route-nav-item active"
                : "route-nav-item"
            }
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => navigate(item.path)}
          >
            <img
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

export default function RoutePage() {
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAnalysis() {
      const accessToken =
        localStorage.getItem("accessToken");

      if (!accessToken) {
        navigate("/login", {
          replace: true,
        });

        return;
      }

      try {
        const data = await getTodayAnalysis();

        if (!cancelled) {
          setAnalysis(data);

          if (data) {
            localStorage.setItem(
              "dailyDiagnosisResult",
              JSON.stringify(data)
            );
          } else {
            localStorage.removeItem("dailyDiagnosisResult");
          }
        }
      } catch (requestError) {
        if (requestError.message?.includes("로그인")) {
          navigate("/login", { replace: true });
          return;
        }

        if (!cancelled) {
          setErrorMessage(
            requestError.message ||
              "분석 결과를 불러오지 못했습니다."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnalysis();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const todos =
    analysis?.todos?.length > 0
      ? analysis.todos
          .slice(0, 3)
          .map(normalizeRecommendation)
      : [];

  const avoidances =
    analysis?.avoidances?.length > 0
      ? analysis.avoidances
          .slice(0, 3)
          .map(normalizeRecommendation)
      : [];

  const energyScore =
  typeof analysis?.energyScore === "number"
    ? analysis.energyScore
    : 0;

const energyLevel =
analysis?.energyLevel || "VERY_LOW";

const showTodayFirst =
energyScore >= 60 &&
todos.length > avoidances.length;

const headline =
  analysis?.routeComment ||
  analysis?.headline ||
  getEnergyText(energyLevel);

  const summary =
    analysis?.routeJudgmentComment ||
    analysis?.summary ||
    "";

const routeComment =
  analysis?.routeComment || "";

  return (
  <main className="route-screen">
    <div className="route-page">
      <section className="route-scroll-area">
        <header className="route-page-header">
          <p className="route-brand">
            Not Today
          </p>

          <h1>루트</h1>

          <p>
            나의 상태를 분석하고
            <br />
            필요한 관리만 추천받아보세요.
          </p>
        </header>

        <section className="route-result-card">
          <p className="route-result-label">
            오늘의 컨디션 반영
          </p>

          {loading ? (
            <div className="route-loading">
              오늘의 컨디션을 분석하고 있습니다.
            </div>
          ) : errorMessage ? (
            <p className="route-error-message" role="alert">
              {errorMessage}
            </p>
          ) : !analysis ? (
            <div className="route-before-diagnosis">
              <div className="route-condition">
                <img
                  className="route-condition-character"
                  src={routeBefore}
                  alt="진단 전 캐릭터"
                />

                <div className="route-condition-copy">
                  <h2>오늘의 진단이 필요해요</h2>
                  <p>오늘의 루트를 아직 만들지 않았어요.</p>
                </div>
              </div>

              <p className="route-before-comment">
                짧은 진단으로 오늘 필요한 관리와<br />
                미뤄도 되는 것을 알려드릴게요.
              </p>

              <button
                className="route-diagnosis-button"
                type="button"
                onClick={() => navigate("/daily-check")}
              >
                오늘의 진단 시작하기
              </button>
            </div>
          ) : (
            <>
              <div className="route-condition">
                <img
                  className="route-condition-character"
                  src={getEnergyImage(energyScore)}
                  alt={`${headline} 상태 캐릭터`}
                />

                <div className="route-condition-copy">
                  <h2>{headline}</h2>
                  <p>에너지 {energyScore}%</p>
                </div>
              </div>

              <div className="route-ai-summary">
                AI가 오늘 {avoidances.length}가지를
                덜어냈어요!
              </div>

              <section className="route-today-section">
                <h3>오늘의 루트</h3>

                <p>
                  꼭 필요한 것만 남기고 불필요한
                  것은 덜어드려요.
                </p>

                {showTodayFirst ? (
  <>
    <RecommendationList
      type="today"
      title="Today"
      subtitle="오늘은 필요한 것"
      items={todos}
    />

    <RecommendationList
      type="avoid"
      title="Not Today"
      subtitle="오늘은 미루셔도 되는 것"
      items={avoidances}
    />
  </>
) : (
  <>
    <RecommendationList
      type="avoid"
      title="Not Today"
      subtitle="오늘은 미루셔도 되는 것"
      items={avoidances}
    />

    <RecommendationList
      type="today"
      title="Today"
      subtitle="오늘은 필요한 것"
      items={todos}
    />
  </>
)}
              </section>

              <section className="route-ai-reason">
              <h3>
                <img
                  className="route-ai-reason-icon"
                  src={aiBookIcon}
                  alt=""
                  aria-hidden="true"
                />
                AI가 이렇게 판단했어요
              </h3>

                <p>{summary}</p>
              </section>
            </>
          )}
        </section>

        {analysis && <section className="beauty-route-banner">
          <div className="beauty-route-copy">
            <h2>BEAUTY ROUTE</h2>
            <h3>오늘은, 해볼까요?</h3>

            <p>{routeComment}</p>

            <button
              type="button"
              onClick={() =>
                navigate("/beauty-route")
              }
            >
              나만의 뷰티 루트 만들기
            </button>
          </div>

          <img
            className="beauty-route-image"
            src={beautyRouteImage}
            alt="세럼과 크림으로 구성된 뷰티 루트"
          />
        </section>}
      </section>

      <BottomNavigation navigate={navigate} />
    </div>
  </main>
);
}
