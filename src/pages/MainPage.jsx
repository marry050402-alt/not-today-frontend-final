import {useEffect,useState,} from "react";
import { useNavigate } from "react-router-dom";
import "./MainPage.css";

import homeBackgroundCircle from "../assets/home/home-background-circle.svg";
import homeBackgroundHeart from "../assets/home/home-background-heart.svg";
import homeBackgroundPulse from "../assets/home/home-background-pulse.svg";
import energyBefore from "../assets/characters/energy-before.png";
import energyLevel1 from "../assets/characters/energy-20.png";
import energyLevel2 from "../assets/characters/energy-40.png";
import energyLevel3 from "../assets/characters/energy-60.png";
import energyLevel4 from "../assets/characters/energy-80.png";
import energyLevel5 from "../assets/characters/energy-100.png";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";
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

function normalizeList(value, fallback = []) {
  if (Array.isArray(value)) {
    const filtered = value
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        return (
          item?.title ??
          item?.label ??
          item?.description ??
          ""
        ).trim();
      })
      .filter(Boolean);

    return filtered.length > 0 ? filtered : fallback;
  }

  if (typeof value === "string" && value.trim()) {
    const items = value
      .split(/\||,|\n/)
      .map((item) => item.trim())
      .filter(Boolean);

    return items.length > 0 ? items : fallback;
  }

  return fallback;
}

function getEnergyCharacter(score) {
  if (score <= 20) return energyLevel1;
  if (score <= 40) return energyLevel2;
  if (score <= 60) return energyLevel3;
  if (score <= 80) return energyLevel4;

  return energyLevel5;
}

function getEnergyMessage(score) {
  if (score <= 20) {
    return "오늘은 충분히 쉬셔도 내일의 내가 더 좋아질 거예요.";
  }

  if (score <= 40) {
    return "무리하지 마시고 꼭 필요한 일만 천천히 해보세요.";
  }

  if (score <= 60) {
    return "가벼운 관리부터 하나씩 시작해보기 좋은 날이에요.";
  }

  if (score <= 80) {
    return "좋은 에너지를 활용해 계획하신 관리를 진행해보세요.";
  }

  return "오늘의 좋은 컨디션으로 하고 싶었던 일에 도전해보세요.";
}

function RecommendationSection({
  type,
  title,
  description,
  items,
}) {
  const isToday = type === "today";

  return (
    <section
      className={
        isToday
          ? "recommend-section today-section"
          : "recommend-section not-today-section"
      }
    >
      <header className="recommend-section-header">
        <img
          className="recommend-status-icon"
          src={
            isToday
              ? "/icons/circle-check.svg"
              : "/icons/cancel-circle.svg"
          }
          alt=""
          aria-hidden="true"
        />

        <div>
          <h2
            className={
              isToday
                ? "recommend-title today-title"
                : "recommend-title not-today-title"
            }
          >
            {title}
          </h2>

          <p className="recommend-description">
            {description}
          </p>
        </div>
      </header>

      <div
        className={
          isToday
            ? "recommend-list today-list"
            : "recommend-list not-today-list"
        }
      >
        {items.length > 0 ? (
          <ul>
            {items.map((item, index) => (
              <li key={`${type}-${index}-${item}`}>
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="recommend-empty">
            오늘의 진단으로 맞춤 추천을 받아보세요
          </p>
        )}
      </div>
    </section>
  );
}

function BottomNavigation({ navigate }) {
  return (
    <nav
      className="main-bottom-navigation"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.path === "/main";

        return (
          <button
            key={item.label}
            className={
              active
                ? "main-nav-item active"
                : "main-nav-item"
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

function MainPage() {
  const navigate = useNavigate();

  const [homeSummary, setHomeSummary] =
    useState(null);

  const [homeError, setHomeError] =
    useState("");

  const [diagnosisResult, setDiagnosisResult] =
  useState(() => {
    try {
      const savedResult = localStorage.getItem(
        "dailyDiagnosisResult"
      );

      return savedResult
        ? JSON.parse(savedResult)
        : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let cancelled = false;

    async function loadHomeSummary() {
      const accessToken =
        localStorage.getItem("accessToken");

      if (!accessToken) {
        navigate("/login", {
          replace: true,
        });
        return;
      }

      if (!API_BASE_URL) {
        throw new Error(
          "백엔드 서버 주소가 설정되지 않았습니다."
        );
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/v1/home/summary`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "ngrok-skip-browser-warning": "1",
            },
          }
        );

        let data = null;

        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (response.status === 401) {
          localStorage.removeItem("accessToken");

          navigate("/login", {
            replace: true,
          });
          return;
        }

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "홈 정보를 불러오지 못했습니다."
          );
        }

        if (!cancelled) {
          // 이번 주 주간 질문이 필요하면
          // 주간 질문 화면으로 먼저 이동합니다.
          if (data.weeklyDiagnosisReady === true) {
            navigate("/question?scope=weekly&next=main", {
              replace: true,
            });

            return;
          }

          setHomeSummary(data);

          if (data.dailyDiagnosisReady === true) {
            setDiagnosisResult(null);

            localStorage.removeItem(
              "dailyDiagnosisResult"
            );
          } else {
            const restoredAnalysis =
              data.analysis ||
              (data.energyScore != null
                ? {
                    energyScore: data.energyScore,
                    energyLevel: data.energyLevel,
                    headline: data.headline,
                    summary: data.summary,
                    todos: data.todos || [],
                    avoidances: data.avoidances || [],
                    generatedBy: data.generatedBy,
                  }
                : null);

            setDiagnosisResult(restoredAnalysis);

            if (restoredAnalysis) {
              localStorage.setItem(
                "dailyDiagnosisResult",
                JSON.stringify(restoredAnalysis)
              );
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          setHomeError(
            error.message ||
              "홈 정보를 불러오지 못했습니다."
          );
        }
      }
    }

    loadHomeSummary();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const energyScore = Math.min(
  100,
  Math.max(
    0,
    Number(diagnosisResult?.energyScore ?? 0)
  )
);

  const todayItems = normalizeList(
  diagnosisResult?.todos ??
    diagnosisResult?.todayItems ??
    diagnosisResult?.recommendations,
  []
);

  const notTodayItems = normalizeList(
  diagnosisResult?.avoidances ??
    diagnosisResult?.notTodayItems ??
    diagnosisResult?.warnings,
  []
);

  const showNotTodayFirst =
    notTodayItems.length > todayItems.length ||
    (notTodayItems.length === todayItems.length &&
      energyScore <= 40);

  const recommendationSections = showNotTodayFirst
    ? [
        {
          type: "not-today",
          title: "Not Today",
          description: "오늘은 미루셔도 되는 것",
          items: notTodayItems,
        },
        {
          type: "today",
          title: "Today",
          description: "오늘 필요한 것",
          items: todayItems,
        },
      ]
    : [
        {
          type: "today",
          title: "Today",
          description: "오늘 필요한 것",
          items: todayItems,
        },
        {
          type: "not-today",
          title: "Not Today",
          description: "오늘은 미루셔도 되는 것",
          items: notTodayItems,
        },
      ];

  const energyCharacter =
    getEnergyCharacter(energyScore);

  const energyMessage =
    diagnosisResult?.headline ||
    diagnosisResult?.summary ||
    getEnergyMessage(energyScore);

  const answeredCount =
  homeSummary?.dailyAnsweredCount ??
  diagnosisResult?.usedQuestionCodes?.length ??
  diagnosisResult?.answeredCount ??
  0;

  const needsDailyDiagnosis =
  homeSummary?.dailyDiagnosisReady === true;

  const isHomeLoading =
    homeSummary === null && !homeError;

return (
  <main className="main-screen">
    <div className="main-page">
      <div className="main-page-content">
        <div
          className="main-background-decorations"
          aria-hidden="true"
        >
          <img
            className="main-background-circle"
            src={homeBackgroundCircle}
            alt=""
          />

          <img
            className="main-background-heart"
            src={homeBackgroundHeart}
            alt=""
          />

          <img
            className="main-background-pulse"
            src={homeBackgroundPulse}
            alt=""
          />
        </div>

        <header className="main-brand">
          <h1>Not Today</h1>
        </header>

          {isHomeLoading ? (
  <section className="main-diagnosis-required">
    <p>홈 정보를 불러오고 있습니다.</p>
  </section>
) : needsDailyDiagnosis ? (
  <>
    <section className="main-energy-section main-energy-before">
      <div className="main-energy-heading">
        <img
          src="/icons/battery-eco-charging.svg"
          alt=""
          aria-hidden="true"
        />

        <span>오늘의 에너지</span>
      </div>

      <div className="main-energy-result">
        <div className="main-energy-score">
          <p>
            오늘의 에너지를
            <br />
            측정 해볼까요?
          </p>
        </div>

        <img
          className="main-energy-character"
          src={energyBefore}
          alt="오늘의 에너지 진단 전 캐릭터"
        />
      </div>
    </section>

    <section className="main-ai-message">
      <span
        className="main-quote main-quote-left"
        aria-hidden="true"
      >
        “
      </span>

      <p>
        간단한 질문으로
        <br />
        당신의 컨디션을 분석해드려요!
      </p>

      <span
        className="main-quote main-quote-right"
        aria-hidden="true"
      >
        ”
      </span>
    </section>

    <section className="main-recommend-card">
      <div className="main-recommend-sections">
        <RecommendationSection
          type="today"
          title="Today"
          description="오늘 필요한 것"
          items={[]}
        />

        <RecommendationSection
          type="not-today"
          title="Not Today"
          description="오늘은 미루셔도 되는 것"
          items={[]}
        />
      </div>
    </section>

    <button
      className="main-diagnosis-start-button"
      type="button"
      onClick={() => navigate("/daily-check")}
    >
      오늘의 진단 시작하기
    </button>
  </>
) : diagnosisResult ? (
  <>
    <section className="main-energy-section">
      <div className="main-energy-heading">
        <img
          src="/icons/battery-eco-charging.svg"
          alt=""
          aria-hidden="true"
        />

        <span>오늘의 에너지</span>
      </div>

      <div className="main-energy-result">
        <div className="main-energy-score">
          <p>오늘 나의 에너지는</p>

          <strong>
            {energyScore}
            <span>%</span>
          </strong>
        </div>

        <img
          className="main-energy-character"
          src={energyCharacter}
          alt={`오늘의 에너지 ${energyScore}% 캐릭터`}
        />
      </div>
    </section>

    <section className="main-ai-message">
      <span
        className="main-quote main-quote-left"
        aria-hidden="true"
      >
        “
      </span>

      <p>{energyMessage}</p>

      <span
        className="main-quote main-quote-right"
        aria-hidden="true"
      >
        ”
      </span>
    </section>

    <section className="main-recommend-card">
      <div className="main-recommend-sections">
          {recommendationSections.map(
            (section) => (
              <RecommendationSection
                key={section.type}
                type={section.type}
                title={section.title}
                description={section.description}
                items={section.items}
              />
            )
          )}
        </div>

        <footer className="main-recommend-footer">
          <p>
            응답하신 {answeredCount}개 항목을
            바탕으로 추천했습니다.
          </p>

          <button
            type="button"
            onClick={() => navigate("/route")}
          >
            루트 보기
          </button>
        </footer>
      </section>
    </>
  ) : (
    <section className="main-diagnosis-required">
      <p>
        오늘의 진단 결과를 불러오지
        못했습니다.
      </p>

      <button
        type="button"
        onClick={() => navigate("/route")}
      >
        진단 결과 다시 불러오기
      </button>
    </section>
  )}

        </div>

        <BottomNavigation navigate={navigate} />
      </div>
    </main>
  );
}

export default MainPage;
