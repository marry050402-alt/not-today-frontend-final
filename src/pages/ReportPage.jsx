import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import energyLevel1 from "../assets/route/energy-level-1.png";
import energyLevel2 from "../assets/route/energy-level-2.png";
import energyLevel3 from "../assets/route/energy-level-3.png";
import energyLevel4 from "../assets/route/energy-level-4.png";
import energyLevel5 from "../assets/route/energy-level-5.png";

const REPORT_CHARACTER_IMAGES = {
  1: energyLevel1,
  2: energyLevel2,
  3: energyLevel3,
  4: energyLevel4,
  5: energyLevel5,
};

function getReportCharacter(score) {
  const numericScore = Number(score);

  if (!Number.isFinite(numericScore)) {
    return energyLevel3;
  }

  if (numericScore <= 20) {
    return energyLevel1;
  }

  if (numericScore <= 40) {
    return energyLevel2;
  }

  if (numericScore <= 60) {
    return energyLevel3;
  }

  if (numericScore <= 80) {
    return energyLevel4;
  }

  return energyLevel5;
}

import "./ReportPage.css";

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

const EMPTY_REPORT = {
  averageEnergyScore: 0,
  previousPeriodAverageEnergyScore: null,
  changeFromPreviousPeriod: null,
  recoveryDays: 0,
  sufficientSleepDays: 0,
  energyChart: [],
  insight:
    "아직 에너지 기록이 부족해요. 오늘의 진단부터 시작해보세요.",
  managementRanking: [],
};

const LOCKED_PREVIEW = {
  averageEnergyScore: 68,
  previousPeriodAverageEnergyScore: 62,
  changeFromPreviousPeriod: 6,
  recoveryDays: 18,
  sufficientSleepDays: 21,
  energyChart: [
    { date: "2026-08-01", score: 54 },
    { date: "2026-08-05", score: 68 },
    { date: "2026-08-10", score: 60 },
    { date: "2026-08-15", score: 76 },
    { date: "2026-08-20", score: 64 },
    { date: "2026-08-25", score: 81 },
    { date: "2026-08-30", score: 73 },
  ],
  insight:
    "월간 에너지 변화와 생활 패턴을 분석하고 있어요.",
  managementRanking: [
    {
      rank: 1,
      managementCode: "WORKOUT",
      label: "운동",
      count: 8,
    },
    {
      rank: 2,
      managementCode: "SKINCARE",
      label: "스킨케어",
      count: 6,
    },
    {
      rank: 3,
      managementCode: "STRETCHING",
      label: "스트레칭",
      count: 4,
    },
  ],
};

function formatShortDate(value) {
  if (!value) return "";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return [
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join(".");
}

function formatRange(startDate, endDate) {
  if (!startDate || !endDate) {
    return "";
  }

  return `${formatShortDate(
    startDate
  )} ~ ${formatShortDate(endDate)}`;
}

function BottomNavigation({ navigate }) {
  return (
    <nav
      className="report-bottom-navigation"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.path === "/report";

        return (
          <button
            key={item.label}
            className={
              active
                ? "report-nav-item active"
                : "report-nav-item"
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

function EnergyChart({ points }) {
  const normalizedPoints = Array.isArray(points)
    ? points.filter(
        (point) =>
          point &&
          Number.isFinite(Number(point.score))
      )
    : [];

  const chartPoints =
    normalizedPoints.length > 0
      ? normalizedPoints
      : [
          { date: "", score: 0 },
          { date: "", score: 0 },
        ];

  const width = 300;
  const height = 130;
  const paddingX = 15;
  const paddingTop = 13;
  const paddingBottom = 24;
  const drawableWidth = width - paddingX * 2;
  const drawableHeight =
    height - paddingTop - paddingBottom;

  const coordinates = chartPoints.map(
    (point, index) => {
      const denominator = Math.max(
        chartPoints.length - 1,
        1
      );

      const x =
        paddingX +
        (index / denominator) * drawableWidth;

      const score = Math.max(
        0,
        Math.min(100, Number(point.score) || 0)
      );

      const y =
        paddingTop +
        drawableHeight -
        (score / 100) * drawableHeight;

      return {
        ...point,
        x,
        y,
      };
    }
  );

  const polylinePoints = coordinates
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints = [
    `${coordinates[0].x},${
      height - paddingBottom
    }`,
    polylinePoints,
    `${coordinates.at(-1).x},${
      height - paddingBottom
    }`,
  ].join(" ");

  if (normalizedPoints.length === 0) {
    return (
      <div className="report-chart-empty">
        <span>아직 표시할 에너지 기록이 없어요.</span>
        <small>
          오늘의 진단을 완료하면 그래프가 표시돼요.
        </small>
      </div>
    );
  }

  return (
    <div className="report-chart-wrapper">
      <svg
        className="report-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="기간별 에너지 변화 그래프"
      >
        {[25, 50, 75, 100].map((score) => {
          const y =
            paddingTop +
            drawableHeight -
            (score / 100) * drawableHeight;

          return (
            <line
              key={score}
              className="report-chart-grid"
              x1={paddingX}
              x2={width - paddingX}
              y1={y}
              y2={y}
            />
          );
        })}

        <polygon
          className="report-chart-area"
          points={areaPoints}
        />

        <polyline
          className="report-chart-line"
          points={polylinePoints}
        />

        {coordinates.map((point, index) => (
          <circle
            key={`${point.date}-${index}`}
            className="report-chart-point"
            cx={point.x}
            cy={point.y}
            r="3.7"
          />
        ))}
      </svg>

      <div className="report-chart-labels">
        {coordinates.map((point, index) => (
          <span key={`${point.date}-label-${index}`}>
            {formatShortDate(point.date)}
          </span>
        ))}
      </div>
    </div>
  );
}

function EnergyCard({ report }) {
  const score = Number(
    report.averageEnergyScore ?? 0
  );

  const change = report.changeFromPreviousPeriod;

  return (
    <section className="report-card report-energy-card">
      <div className="report-energy-card-header">
        <div>
          <h2>
            {report.period === "MONTHLY"
              ? "월간 에너지"
              : "주간 에너지"}
          </h2>

          <div className="report-energy-score">
            <strong>{score}</strong>
            <span>%</span>
            <small>
              {report.period === "MONTHLY"
                ? "이번 달 평균"
                : "이번 주 평균"}
            </small>
          </div>
        </div>

        <span className="report-date-range">
          {formatRange(
            report.startDate,
            report.endDate
          )}
          <b aria-hidden="true">⌄</b>
        </span>
      </div>

      {change !== null &&
        change !== undefined && (
          <p
            className={
              change >= 0
                ? "report-change positive"
                : "report-change negative"
            }
          >
            지난 기간보다{" "}
            <strong>
              {change > 0 ? "+" : ""}
              {change}점
            </strong>
          </p>
        )}

      <EnergyChart points={report.energyChart} />
    </section>
  );
}

function SummaryCard({
  title,
  value,
  description,
}) {
  return (
    <article className="report-card report-summary-card">
      <h2>{title}</h2>

      <p className="report-summary-value">
        <strong>{value}</strong>
        <span>일</span>
      </p>

      <small>{description}</small>
    </article>
  );
}

function InsightCard({
  insight,
  energyScore,
}) {
  const characterImage =
    getReportCharacter(energyScore);

  return (
    <section className="report-card report-insight-card">
      <h2>AI 인사이트</h2>

      <div>
        <img
          src={characterImage}
          alt={`주간 평균 에너지 ${energyScore ?? 0}점 캐릭터`}
        />

        <p>
          {insight ||
            "아직 에너지 기록이 부족해요. 오늘의 진단부터 시작해보세요."}
        </p>
      </div>
    </section>
  );
}

function RankingCard({ rankings }) {
  const items =
    Array.isArray(rankings) && rankings.length > 0
      ? rankings.slice(0, 3)
      : [
          {
            rank: 1,
            label: "아직 기록이 없어요",
            count: 0,
          },
          {
            rank: 2,
            label: "오늘의 진단을 완료해보세요",
            count: 0,
          },
          {
            rank: 3,
            label: "관리 기록이 여기에 표시돼요",
            count: 0,
          },
        ];

  return (
    <section className="report-card report-ranking-card">
      <h2>에너지 회복을 위한 관리</h2>

      <ol>
        {items.map((item, index) => (
          <li
            key={`${item.managementCode || item.label}-${index}`}
          >
            <span className="report-rank-number">
              {item.rank || index + 1}
            </span>

            <strong>{item.label}</strong>

            <span className="report-rank-count">
              {item.count}회
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SubscriptionLock({
  message,
  onSubscribe,
}) {
  return (
    <div className="report-lock-layer">
      <div className="report-lock-dialog">
        <span
          className="report-lock-icon"
          aria-hidden="true"
        >
          <img
            src="/icons/square-lock-01.png"
            alt=""
          />
        </span>

        <h2>구독하면 확인할 수 있어요.</h2>

        <p>
          {message ||
            "월간 에너지 변화와 패턴을 확인하고, 더 깊이 있는 분석을 받아보세요."}
        </p>

        <button
          type="button"
          onClick={onSubscribe}
        >
          구독하기
        </button>
      </div>
    </div>
  );
}

function ReportPage() {
  const navigate = useNavigate();

  const [period, setPeriod] =
    useState("WEEKLY");

  const [report, setReport] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadReport() {
      const accessToken =
        localStorage.getItem("accessToken");

      if (!accessToken) {
        navigate("/login", {
          replace: true,
        });
        return;
      }

      setLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/v1/reports?period=${period}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            signal: controller.signal,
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
              "리포트를 불러오지 못했습니다."
          );
        }

        setReport(data);
      } catch (requestError) {
        if (requestError.name === "AbortError") {
          return;
        }

        console.error(
          "리포트를 불러오지 못했습니다.",
          requestError
        );

        setErrorMessage(
          requestError.message ||
            "리포트를 불러오지 못했습니다."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      controller.abort();
    };
  }, [period, navigate]);

  const displayReport = useMemo(() => {
  if (report?.locked) {
    return {
      ...LOCKED_PREVIEW,
      period: report.period || period,
      startDate: report.startDate,
      endDate: report.endDate,
    };
  }

  return {
    ...EMPTY_REPORT,
    ...(report || {}),
  };
}, [report, period]);

  function changePeriod(nextPeriod) {
    if (nextPeriod === period) {
      return;
    }

    setPeriod(nextPeriod);
  }

  return (
    <main className="report-page">
      <section className="report-container">
        <div className="report-scroll-area">
          <header className="report-header">
            <p className="report-brand">
              Not Today
            </p>

            <h1>나의 변화 리포트</h1>

            <p>
              나의 상태를 분석하고
              <br />
              필요한 관리를 추천받아보세요.
            </p>

            <div
              className="report-period-tabs"
              role="tablist"
              aria-label="리포트 기간"
            >
              <button
                className={
                  period === "WEEKLY"
                    ? "active"
                    : ""
                }
                type="button"
                role="tab"
                aria-selected={
                  period === "WEEKLY"
                }
                onClick={() => {
                  window.location.reload();
                }}
              >
                주간
              </button>

              <button
                className={
                  period === "MONTHLY"
                    ? "active"
                    : ""
                }
                type="button"
                role="tab"
                aria-selected={
                  period === "MONTHLY"
                }
                onClick={() =>
                  changePeriod("MONTHLY")
                }
              >
                월간
                <img
                  className="report-premium-icon"
                  src="/icons/crown-03.png"
                  alt=""
                  aria-hidden="true"
                />
              </button>
            </div>
          </header>

          {loading ? (
            <section className="report-loading">
              <span />
              <p>리포트를 불러오고 있어요.</p>
            </section>
          ) : errorMessage ? (
            <section className="report-error">
              <p role="alert">
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={() =>
                  setPeriod((current) =>
                    current === "WEEKLY"
                      ? "MONTHLY"
                      : "WEEKLY"
                  )
                }
              >
                다시 불러오기
              </button>
            </section>
          ) : (
            <div className="report-data-area">
              <EnergyCard
                report={displayReport}
              />

              <section className="report-summary-grid">
                <SummaryCard
                  title="회복 데이"
                  value={
                    displayReport.recoveryDays
                  }
                  description="잘 쉬는 날이 에너지를 만들어요."
                />

                <SummaryCard
                  title="충분한 수면"
                  value={
                    displayReport.sufficientSleepDays
                  }
                  description="수면이 충분했던 날은 다음 날이 더 가벼웠어요."
                />
              </section>

              <InsightCard
                insight={displayReport.insight}
                energyScore={
                  displayReport.averageEnergyScore
                }
              />

              <RankingCard
                rankings={
                  displayReport.managementRanking
                }
              />

              {report?.locked && (
                <SubscriptionLock
                  message={report.lockMessage}
                  onSubscribe={() => {
                    window.alert(
                      "구독 기능은 준비 중입니다."
                    );
                  }}
                />
              )}
            </div>
          )}
        </div>

        <BottomNavigation navigate={navigate} />
      </section>
    </main>
  );
}

export default ReportPage;