import { useNavigate } from "react-router-dom";
import "./DiagnosisPage.css";



function DailyDiagnosisIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="12" y="11" width="23" height="28" rx="5" />
      <path d="M19 8h10a3 3 0 0 1 3 3v2H16v-2a3 3 0 0 1 3-3Z" />
      <path d="m29 34 8-8a3 3 0 0 1 4 4l-8 8-5 1 1-5Z" />
    </svg>
  );
}

function BasicDiagnosisIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="12" y="10" width="24" height="30" rx="5" />
      <path d="M19 7h10a3 3 0 0 1 3 3v2H16v-2a3 3 0 0 1 3-3Z" />
      <path d="m19 26 4 4 7-8" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5h4" />
    </svg>
  );
}

function QuestionsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="4" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  );
}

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

function formatDiagnosisDate(dateValue) {
  if (!dateValue) {
    return "진단 전";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "진단 전";
  }

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join(".");
}

function getRemainingDays(dateValue) {
  if (!dateValue) {
    return 7;
  }

  const lastDate = new Date(dateValue);

  if (Number.isNaN(lastDate.getTime())) {
    return 7;
  }

  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + 7);

  return Math.max(
    0,
    Math.ceil(
      (nextDate.getTime() - Date.now()) / 86400000
    )
  );
}

export function BottomNavigation({ navigate }) {
  return (
    <nav
      className="diagnosis-bottom-navigation"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.path === "/diagnosis";

        return (
          <button
            key={item.label}
            className={
              active
                ? "diagnosis-nav-item active"
                : "diagnosis-nav-item"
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

export default function DiagnosisPage() {
  const navigate = useNavigate();

  const lastDiagnosisDate = localStorage.getItem(
    "lastBasicDiagnosisDate"
  );

  const remainingDays = getRemainingDays(
    lastDiagnosisDate
  );

return (
  <main className="diagnosis-screen">
    <div className="diagnosis-page">
      <section className="diagnosis-content">
        <p className="diagnosis-brand">
          Not Today
        </p>

        <h1>진단</h1>

        <p className="diagnosis-intro">
          나의 상태를 분석하고
          <br />
          필요한 관리를 추천받아보세요.
        </p>

        <section className="diagnosis-section daily-section">
          <h2>오늘의 진단</h2>

          <article className="diagnosis-card daily-card">
            <div className="diagnosis-card-main">
              <span className="diagnosis-icon-circle">
                <DailyDiagnosisIcon />
              </span>

              <div className="diagnosis-card-copy">
                <h3>오늘의 에너지 진단</h3>

                <p>
                  오늘의 컨디션을 간단히 확인하고
                  <br />
                  나에게 꼭 맞는 추천을 받아보세요.
                </p>
              </div>
            </div>

            <div
              className="diagnosis-meta"
              aria-label="진단 소요 정보"
            >
              <span>
                <ClockIcon />
                약 1분
              </span>

              <span>
                <QuestionsIcon />
                6개 문항
              </span>
            </div>

            <button
                className="daily-start-button"
                type="button"
                onClick={() => navigate("/daily-check")}
                >
  오늘의 진단 시작하기
</button>
          </article>
        </section>

        <section className="diagnosis-section basic-section">
          <h2>기본 진단</h2>

          <p className="basic-section-description">
            생활습관과 피부 상태 등 7개 항목을
            분석해요.
          </p>

          <article className="diagnosis-card basic-card">
            <div className="diagnosis-card-main">
              <span className="diagnosis-icon-circle">
                <BasicDiagnosisIcon />
              </span>

              <div className="basic-diagnosis-info">
                <span>최근 진단</span>

                <span>
                  {formatDiagnosisDate(
                    lastDiagnosisDate
                  )}
                </span>

                <span>다음 권장 진단까지</span>

                <strong>
                  D-{remainingDays}일
                </strong>
              </div>
            </div>

            <div className="basic-card-action">
              <p>
                생활 패턴이 달라졌다면
                <br />
                기본 진단을 다시 받아보세요.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/questions?scope=weekly&next=daily"
                  )
                }
              >
                다시 진단하기
                <b aria-hidden="true">›</b>
              </button>
            </div>
          </article>
        </section>
      </section>

      <BottomNavigation navigate={navigate} />
    </div>
  </main>
  );
}