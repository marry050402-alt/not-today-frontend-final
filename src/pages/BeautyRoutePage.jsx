import { useState } from "react";
import { useNavigate } from "react-router-dom";

import beautyRouteHero from "../assets/route/beauty-route-hero.png";
import beautyRouteImage from "../assets/route/beauty-route.png";
import recommendationCharacter from "../assets/route/energy-level-5.png";

import aiContentIcon from "../assets/beauty-route/icons/ai-content-generator-01.png";
import bookIcon from "../assets/beauty-route/icons/book-open-text.png";
import botIcon from "../assets/beauty-route/icons/bot-message-square.png";
import calendarIcon from "../assets/beauty-route/icons/calendar-04.png";
import clockIcon from "../assets/beauty-route/icons/clock-hour-3.png";
import clockResultIcon from "../assets/beauty-route/icons/clock-hour-3-1.png";
import preferenceIcon from "../assets/beauty-route/icons/message-square-heart.png";
import walletIcon from "../assets/beauty-route/icons/wallet-03.png";
import worryIcon from "../assets/beauty-route/icons/worry.png";

import "./BeautyRoutePage.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

const TIME_OPTIONS = [
  "1시간",
  "2시간",
  "3시간",
  "4시간+",
];

const BUDGET_OPTIONS = [
  "10만원 이하",
  "10~20만원",
  "20~30만원",
  "30만원 이상",
];

const CONCERN_OPTIONS = [
  ["DRY", "피부건조"],
  ["TROUBLE", "피부 트러블"],
  ["ELASTICITY", "피부 탄력"],
  ["FATIGUE", "피로"],
  ["SWELLING", "붓기"],
  ["SENSITIVE", "민감성"],
];

const PREFERENCE_OPTIONS = [
  ["PROCEDURE", "시술 선호"],
  ["NON_INVASIVE", "시술은 부담스러움"],
  ["ANY", "상관 없음"],
];

function formatPrice(value) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return "0";
  }

  return new Intl.NumberFormat("ko-KR").format(
    numberValue
  );
}

function getTodayDate() {
  const today = new Date();
  const timezoneOffset =
    today.getTimezoneOffset() * 60000;

  return new Date(
    today.getTime() - timezoneOffset
  )
    .toISOString()
    .slice(0, 10);
}

function getConcernLabel(value) {
  const selectedConcern = CONCERN_OPTIONS.find(
    ([optionValue]) => optionValue === value
  );

  return selectedConcern?.[1] || value;
}

function Header({
  onBack,
  onClose,
  progress,
}) {
  return (
    <>
      <header className="beauty-route-header">
        <button
          type="button"
          onClick={onBack}
          aria-label="이전 화면으로 돌아가기"
        >
          ‹
        </button>

        <strong>뷰티루트</strong>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="뷰티루트 닫기"
          >
            ×
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
      </header>

      {progress !== undefined && (
        <div
          className="beauty-progress"
          aria-label={`진행률 ${progress}%`}
        >
          <span
            style={{
              width: `${progress}%`,
            }}
          />
        </div>
      )}
    </>
  );
}

function Feature({
  icon,
  title,
  description,
}) {
  return (
    <article className="beauty-feature">
      <span className="beauty-feature-icon">
        <img
          src={icon}
          alt=""
          aria-hidden="true"
        />
      </span>

      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </article>
  );
}

function IntroScreen({ onBack, onStart }) {
  return (
    <>
      <Header onBack={onBack} />

      <section className="beauty-intro-hero">
        <img
          src={beautyRouteHero}
          alt="세럼과 크림으로 구성된 뷰티 케어"
        />

        <div
          className="beauty-intro-gradient"
          aria-hidden="true"
        />

        <div className="beauty-intro-copy">
          <h1>
            오늘만큼은,
            <br />
            해볼까요?
          </h1>

          <p>
            병원 케어부터 뷰티 제품까지
            <br />
            <strong>나에게 맞는 루트</strong>로
            한 번에.
          </p>
        </div>
      </section>

      <section className="beauty-feature-panel">
        <Feature
          icon={botIcon}
          title="AI 맞춤 추천 코스"
          description="당신의 조건에 맞는 코스를 자동으로 조합"
        />

        <Feature
          icon={bookIcon}
          title="ACC 프로그램 연계"
          description="실제 ACC에서 경험 가능한 프로그램 구성"
        />

        <Feature
          icon={clockIcon}
          title="예상 시간 & 비용 안내"
          description="방문 전 미리 시간과 비용 확인"
        />

        <Feature
          icon={aiContentIcon}
          title="예약 & 결제 준비 중"
          description="더 편리한 이용을 위해 준비하고 있습니다."
        />

        <button
          className="beauty-main-button"
          type="button"
          onClick={onStart}
        >
          시작하기
        </button>
      </section>
    </>
  );
}

function SelectionButton({
  value,
  label,
  selected,
  onClick,
}) {
  return (
    <button
      type="button"
      className={
        selected
          ? "beauty-select-button selected"
          : "beauty-select-button"
      }
      aria-pressed={selected}
      onClick={() => onClick(value)}
    >
      {label}
    </button>
  );
}

function SectionTitle({
  icon,
  children,
  description,
}) {
  return (
    <h2>
      <img
        className="beauty-section-icon"
        src={icon}
        alt=""
        aria-hidden="true"
      />

      {children}

      {description && (
        <small>{description}</small>
      )}
    </h2>
  );
}

function ConditionScreen({
  form,
  setForm,
  errorMessage,
  onBack,
  onClose,
  onNext,
}) {
  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  return (
    <>
      <Header
        onBack={onBack}
        onClose={onClose}
        progress={50}
      />

      <section className="beauty-step-content">
        <h1>
          가능 시간과 예산을
          <br />
          선택해 주세요.
        </h1>

        <div className="beauty-condition-area">
          <section className="beauty-selection-card">
            <label className="beauty-selection-title">
              방문 예정일
              <small>(선택)</small>
            </label>

            <div className="beauty-date-wrapper">
              <input
                className="beauty-date-field"
                type="date"
                value={form.preferredDate}
                min={getTodayDate()}
                onChange={(event) =>
                  updateForm(
                    "preferredDate",
                    event.target.value
                  )
                }
              />

              <img
                className="beauty-date-icon"
                src={calendarIcon}
                alt=""
                aria-hidden="true"
              />
            </div>
          </section>

          <section className="beauty-selection-card">
            <SectionTitle icon={clockResultIcon}>
              가능시간
            </SectionTitle>

            <div className="beauty-four-grid">
              {TIME_OPTIONS.map((option) => (
                <SelectionButton
                  key={option}
                  value={option}
                  label={option}
                  selected={
                    form.availableTime === option
                  }
                  onClick={(value) =>
                    updateForm(
                      "availableTime",
                      value
                    )
                  }
                />
              ))}
            </div>
          </section>

          <section className="beauty-selection-card">
            <SectionTitle icon={walletIcon}>
              예산
            </SectionTitle>

            <div className="beauty-four-grid">
              {BUDGET_OPTIONS.map((option) => (
                <SelectionButton
                  key={option}
                  value={option}
                  label={option}
                  selected={form.budget === option}
                  onClick={(value) =>
                    updateForm("budget", value)
                  }
                />
              ))}
            </div>
          </section>
        </div>

        {errorMessage && (
          <p
            className="beauty-error"
            role="alert"
          >
            {errorMessage}
          </p>
        )}

        <button
          className="beauty-main-button beauty-bottom-button"
          type="button"
          onClick={onNext}
        >
          다음
        </button>
      </section>
    </>
  );
}

function PreferenceScreen({
  form,
  setForm,
  errorMessage,
  submitting,
  onBack,
  onClose,
  onSubmit,
}) {
  function toggleConcern(value) {
    setForm((current) => {
      if (current.concerns.includes(value)) {
        return {
          ...current,
          concerns: current.concerns.filter(
            (item) => item !== value
          ),
        };
      }

      if (current.concerns.length >= 3) {
        return current;
      }

      return {
        ...current,
        concerns: [
          ...current.concerns,
          value,
        ],
      };
    });
  }

  function selectPreference(value) {
    setForm((current) => ({
      ...current,
      preferences: [value],
    }));
  }

  return (
    <>
      <Header
        onBack={onBack}
        onClose={onClose}
        progress={100}
      />

      <section className="beauty-step-content">
        <h1>
          당신의 고민과 선호를
          <br />
          선택해 주세요.
        </h1>

        <div className="beauty-preference-area">
          <section className="beauty-selection-card">
            <SectionTitle
              icon={worryIcon}
              description="(최대 3개 선택)"
            >
              주요 고민
            </SectionTitle>

            <div className="beauty-concern-grid">
              {CONCERN_OPTIONS.map(
                ([value, label]) => (
                  <SelectionButton
                    key={value}
                    value={value}
                    label={label}
                    selected={form.concerns.includes(
                      value
                    )}
                    onClick={toggleConcern}
                  />
                )
              )}
            </div>
          </section>

          <section className="beauty-selection-card">
            <SectionTitle icon={preferenceIcon}>
              선호하는 관리
            </SectionTitle>

            <div className="beauty-three-grid">
              {PREFERENCE_OPTIONS.map(
                ([value, label]) => (
                  <SelectionButton
                    key={value}
                    value={value}
                    label={label}
                    selected={
                      form.preferences[0] === value
                    }
                    onClick={selectPreference}
                  />
                )
              )}
            </div>
          </section>
        </div>

        {errorMessage && (
          <p
            className="beauty-error"
            role="alert"
          >
            {errorMessage}
          </p>
        )}

        <button
          className="beauty-main-button beauty-bottom-button"
          type="button"
          disabled={submitting}
          onClick={onSubmit}
        >
          {submitting
            ? "AI 코스를 만들고 있습니다..."
            : "AI 코스 추천받기"}
        </button>
      </section>
    </>
  );
}

function SummaryBox({
  icon,
  label,
  value,
}) {
  return (
    <article className="beauty-summary-box">
      <span className="beauty-summary-icon">
        <img
          src={icon}
          alt=""
          aria-hidden="true"
        />
      </span>

      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function ResultScreen({
  result,
  concerns,
  onBack,
  onReservation,
}) {

  const categoryLabels = {
  SKIN: "피부 관리",
  BODY: "바디 관리",
  HAIR: "헤어 관리",
  CLINIC: "병원 관리",
  PRODUCT: "뷰티 제품",
};

const routeSteps = Array.isArray(result?.routeSteps)
  ? result.routeSteps
  : [];

  const concernDescription =
    concerns.length > 0
      ? concerns
          .map(getConcernLabel)
          .join(" + ")
      : "선택하신 고민";

  return (
    <>
      <Header onBack={onBack} />

      <section className="beauty-result-content">
        <header className="beauty-result-heading">
          <div>
            <h1>
              당신을 위한 맞춤
              <br />
              뷰티 루트를 추천드려요!
            </h1>

            <p>
              오늘의 컨디션과 고민에 맞춰
              <br />
              병원 케어와 뷰티 제품을 함께
              추천했어요.
            </p>
          </div>

          <img
            src={beautyRouteImage}
            alt="추천 뷰티 제품"
          />
        </header>

        <section className="beauty-result-summary">
          <SummaryBox
            icon={clockResultIcon}
            label="예상시간"
            value={`약 ${
              result?.estimatedTotalMinutes || 0
            }분`}
          />

          <SummaryBox
            icon={walletIcon}
            label="예상비용"
            value={`약 ${formatPrice(
              result?.estimatedTotalPrice
            )}원`}
          />
        </section>

        <h2 className="beauty-route-list-title">
          추천 루트
        </h2>

        <section className="beauty-route-result-list">
          {routeSteps.map((step) => (
            <article
              className="beauty-result-card"
              key={step.step}
            >
              <div className="beauty-result-step-label">
                <span>STEP {step.step}</span>
                <strong>
                  {categoryLabels[step.category] ||
                    step.category}
                </strong>
              </div>

              <div className="beauty-result-product">
                <div
                  className="beauty-result-thumbnail"
                  aria-hidden="true"
                />

                <div>
                  <h3>{step.title}</h3>

                  <p>{step.description}</p>

                  <div className="beauty-result-tags">
                    {(step.matchedReasons || []).map(
                      (reason, index) => (
                        <span
                          key={`${reason}-${index}`}
                        >
                          # {reason}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>

              <button type="button">
                자세히 보기
              </button>
            </article>
          ))}
        </section>

        <section className="beauty-result-comment">
          <img
            src={recommendationCharacter}
            alt=""
            aria-hidden="true"
          />

          <div>
            <strong>
              이 루트는 이런 분께 추천해요!
            </strong>

            <p>
              {concernDescription} 개선을 원하시는
              분께 추천해 드려요.
            </p>
          </div>
        </section>

        <button
          className="beauty-main-button"
          type="button"
          onClick={onReservation}
        >
          루트 예약하기
        </button>
      </section>
    </>
  );
}

function ReservationModal({
  message,
  onClose,
}) {
  return (
    <div
      className="beauty-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="beauty-reservation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-title"
      >
        <h2 id="reservation-title">
          더 편한 뷰티 루트를
          <br />
          준비하고 있어요
        </h2>

        <div className="beauty-modal-divider" />

        <p>
          현재는 AI가 나에게 맞는
          <br />
          병원 케어와 뷰티 제품을 추천드려요.
        </p>

        <p>
          {message ||
            "예약 및 결제 기능은 추후 제공될 예정입니다."}
        </p>

        <button
          className="beauty-main-button"
          type="button"
          onClick={onClose}
        >
          확인
        </button>

        <small>
          더 나은 경험을 위해 계속 발전할게요!
        </small>
      </section>
    </div>
  );
}

export default function BeautyRoutePage() {
  const navigate = useNavigate();

  const [screen, setScreen] = useState("intro");
  const [result, setResult] = useState(null);

  const [submitting, setSubmitting] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [modalOpen, setModalOpen] =
    useState(false);

  const [form, setForm] = useState({
    preferredDate: "",
    availableTime: "",
    budget: "",
    concerns: [],
    preferences: [],
  });

  function changeScreen(nextScreen) {
    setErrorMessage("");
    setScreen(nextScreen);
  }

  function moveToPreference() {
    if (!form.availableTime) {
      setErrorMessage(
        "가능 시간을 선택해 주세요."
      );
      return;
    }

    if (!form.budget) {
      setErrorMessage("예산을 선택해 주세요.");
      return;
    }

    changeScreen("preference");
  }

  async function requestRecommendation() {
    if (form.concerns.length === 0) {
      setErrorMessage(
        "주요 고민을 한 개 이상 선택해 주세요."
      );
      return;
    }

    if (form.preferences.length === 0) {
      setErrorMessage(
        "선호하는 관리를 선택해 주세요."
      );
      return;
    }

    const accessToken =
      localStorage.getItem("accessToken");

    if (!accessToken) {
      navigate("/login", {
        replace: true,
      });
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/beauty-routes/recommendation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            preferredDate:
              form.preferredDate || null,
            availableTime: form.availableTime,
            budget: form.budget,
            concerns: form.concerns,
            preferences: form.preferences,
          }),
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
        const validationMessage = data?.errors
          ? Object.values(data.errors).join(" ")
          : "";

        throw new Error(
          validationMessage ||
            data?.message ||
            "뷰티 루트를 추천하지 못했습니다."
        );
      }

      setResult(data);
      changeScreen("result");
    } catch (requestError) {
      setErrorMessage(
        requestError.message ||
          "뷰티 루트를 추천하지 못했습니다."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="beauty-route-page">
      <section className="beauty-route-container">
        {screen === "intro" && (
          <IntroScreen
            onBack={() => navigate("/route")}
            onStart={() =>
              changeScreen("condition")
            }
          />
        )}

        {screen === "condition" && (
          <ConditionScreen
            form={form}
            setForm={setForm}
            errorMessage={errorMessage}
            onBack={() =>
              changeScreen("intro")
            }
            onClose={() => navigate("/route")}
            onNext={moveToPreference}
          />
        )}

        {screen === "preference" && (
          <PreferenceScreen
            form={form}
            setForm={setForm}
            errorMessage={errorMessage}
            submitting={submitting}
            onBack={() =>
              changeScreen("condition")
            }
            onClose={() => navigate("/route")}
            onSubmit={requestRecommendation}
          />
        )}

        {screen === "result" && result && (
          <ResultScreen
            result={result}
            concerns={form.concerns}
            onBack={() => navigate("/route")}
            onReservation={() =>
              setModalOpen(true)
            }
          />
        )}

        {modalOpen && (
          <ReservationModal
            message={result?.reservationMessage}
            onClose={() => setModalOpen(false)}
          />
        )}
      </section>
    </main>
  );
}