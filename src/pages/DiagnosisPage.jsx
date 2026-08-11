import { useNavigate } from "react-router-dom";
import "./DiagnosisPage.css";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  );
}

function DiagnosisNavIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 3h6v3H9z" />
      <path d="M8.5 10h7M8.5 14h7M8.5 18h4" />
    </svg>
  );
}

function RouteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21V10" />
      <path d="M12 14c-4.5 0-7-2.8-7-7 4.5 0 7 2.8 7 7Z" />
      <path d="M12 11c0-4.5 2.8-7 7-7 0 4.5-2.8 7-7 7Z" />
    </svg>
  );
}

function ReportIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 20v-8h3v8H5Z" />
      <path d="M10.5 20V5h3v15h-3Z" />
      <path d="M16 20V9h3v11h-3Z" />
    </svg>
  );
}

function MyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c.6-4 3.2-6.5 7.5-6.5s6.9 2.5 7.5 6.5" />
    </svg>
  );
}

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
    path: "/main",
    Icon: HomeIcon,
  },
  {
    label: "진단",
    path: "/diagnosis",
    Icon: DiagnosisNavIcon,
  },
  {
    label: "루트",
    path: "/route",
    Icon: RouteIcon,
  },
  {
    label: "리포트",
    path: "/report",
    Icon: ReportIcon,
  },
  {
    label: "마이",
    path: "/my",
    Icon: MyIcon,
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
      className="diagnosis-bottom-nav"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map(({ label, path, Icon }) => {
        const active = label === "진단";

        return (
          <button
            key={label}
            className={active ? "active" : ""}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => {
              if (path) {
                navigate(path);
              }
            }}
          >
            <Icon />
            <span>{label}</span>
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
    <main className="diagnosis-page">
      <span
        className="diagnosis-bg-circle"
        aria-hidden="true"
      />

      <span
        className="diagnosis-bg-wave"
        aria-hidden="true"
      />

      <span
        className="diagnosis-bg-pulse"
        aria-hidden="true"
      />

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
    </main>
  );
}