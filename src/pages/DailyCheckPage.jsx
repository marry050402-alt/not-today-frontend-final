import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveQuestionAnswer } from "../api/diagnosis.js";
import { BottomNavigation } from "./DiagnosisPage.jsx";

import veryLowIcon from "../assets/energy/frown.svg";
import lowIcon from "../assets/energy/meh.svg";
import normalIcon from "../assets/energy/neutral.svg";
import highIcon from "../assets/energy/happy-01.svg";
import veryHighIcon from "../assets/energy/lasso.svg";

import veryLowSelectedIcon from "../assets/energy/frown-1.svg";
import lowSelectedIcon from "../assets/energy/meh-1.svg";
import normalSelectedIcon from "../assets/energy/neutral-1.svg";
import highSelectedIcon from "../assets/energy/happy-01-1.svg";
import veryHighSelectedIcon from "../assets/energy/lasso-1.svg";
import analysisLoadingCharacter from "../assets/characters/analysis-loading-character.png";

import "./DailyCheckPage.css";


const ENERGY_OPTIONS = [
  [
    "VERY_LOW",
    "매우 낮음",
    veryLowIcon,
    veryLowSelectedIcon,
  ],
  ["LOW", "낮음", lowIcon, lowSelectedIcon],
  ["NORMAL", "보통", normalIcon, normalSelectedIcon],
  ["HIGH", "좋음", highIcon, highSelectedIcon],
  [
    "VERY_HIGH",
    "매우 좋음",
    veryHighIcon,
    veryHighSelectedIcon,
  ],
];

const SKIN_OPTIONS = [
  ["GOOD", "좋음"],
  ["DRY", "건조함"],
  ["OILY", "유분 많음"],
  ["ACNE", "트러블"],
  ["SENSITIVE", "민감함"],
];

const TIME_OPTIONS = [
  ["NONE", "없음"],
  ["TEN_MIN", "10분"],
  ["THIRTY_MIN", "30분"],
  ["ONE_HOUR_PLUS", "1시간 이상"],
];

const CARE_OPTIONS = [
  ["WORKOUT", "운동"],
  ["DIET", "식단"],
  ["SKINCARE", "스킨케어"],
  ["SUPPLEMENT", "영양제"],
  ["MEDITATION", "명상·마음 관리"],
  ["STRETCHING", "스트레칭"],
  ["SLEEP_EARLY", "일찍 자기"],
  ["OTHER", "기타"],
  ["READING", "독서"],
];

const DIFFICULTY_OPTIONS = [
  ["WORK_STUDY", "업무·학업"],
  ["RELATIONSHIP", "대인관계"],
  ["HEALTH", "건강"],
  ["EMOTION", "감정"],
  ["OTHER", "기타"],
];

const FATIGUE_VALUES = {
  VERY_HIGH: "1",
  HIGH: "2",
  NORMAL: "3",
  LOW: "4",
  VERY_LOW: "5",
};

function ChoiceButton({
  value,
  label,
  selected,
  onClick,
}) {
  return (
    <button
      type="button"
      className={`daily-choice ${
        selected ? "selected" : ""
      }`}
      aria-pressed={selected}
      onClick={() => onClick(value)}
    >
      {label}
    </button>
  );
}

function LoadingScreen() {
  return (
    <main className="analysis-loading-page">
      <span
        className="loading-heart"
        aria-hidden="true"
      />

      <span
        className="loading-drop"
        aria-hidden="true"
      />

      <span
        className="loading-pulse"
        aria-hidden="true"
      />

      <img
  className="loading-character-image"
  src={analysisLoadingCharacter}
  alt=""
  aria-hidden="true"
/>

      <p>
        AI가 오늘의 컨디션을
        <br />
        분석하고 있습니다.
      </p>
    </main>
  );
}

function withTimeout(
  promise,
  milliseconds,
  message
) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      window.setTimeout(() => {
        reject(new Error(message));
      }, milliseconds);
    }),
  ]);
}

export default function DailyCheckPage() {
  const navigate = useNavigate();

  const [energy, setEnergy] = useState("NORMAL");
  const [sleep, setSleep] = useState(9);
  const [skin, setSkin] = useState("GOOD");
  const [availableTime, setAvailableTime] =
  useState("ONE_HOUR_PLUS");

  const [plannedCare, setPlannedCare] = useState([
    "WORKOUT",
  ]);

  const [difficulty, setDifficulty] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  function togglePlannedCare(value) {
    setPlannedCare((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );

    setError("");
  }

  function selectDifficulty(value) {
    setDifficulty(value);
    setError("");
  }

  async function analyze() {
  if (
    !energy ||
    !skin ||
    !availableTime ||
    plannedCare.length === 0 ||
    !difficulty
  ) {
    setError(
      "모든 문항에 답변하신 후 분석을 진행해 주세요."
    );
    return;
  }

  setAnalyzing(true);
  setError("");

  try {
    const minimumLoadingTime = new Promise(
      (resolve) => {
        window.setTimeout(resolve, 1800);
      }
    );

    const requests = [
      saveQuestionAnswer({
        questionCode: "TODAY_ENERGY",
        answerValue: energy,
        answerValues: null,
        skipped: false,
      }),

      saveQuestionAnswer({
        questionCode: "LAST_NIGHT_SLEEP",
        answerValue: String(sleep),
        answerValues: null,
        skipped: false,
      }),

      saveQuestionAnswer({
        questionCode: "SKIN_STATUS",
        answerValue: skin,
        answerValues: null,
        skipped: false,
      }),

      saveQuestionAnswer({
        questionCode: "CARE_AVAILABLE_TIME",
        answerValue: availableTime,
        answerValues: null,
        skipped: false,
      }),

      saveQuestionAnswer({
        questionCode: "TODAY_PLANNED_CARE",
        answerValue: null,
        answerValues: plannedCare,
        skipped: false,
      }),

      saveQuestionAnswer({
        questionCode: "HARDEST_MOMENT",
        answerValue: difficulty,
        answerValues: null,
        skipped: false,
      }),
    ];

    await Promise.all([
      withTimeout(
        Promise.all(requests),
        15000,
        "답변 저장 시간이 초과되었습니다. 백엔드 서버를 확인해 주세요."
      ),
      minimumLoadingTime,
    ]);

    navigate("/route", {
      replace: true,
      state: {
        dailyDiagnosisCompleted: true,
        plannedCare,
        difficulty,
      },
    });
  } catch (requestError) {
    console.error(
      "오늘의 진단을 완료하지 못했습니다.",
      requestError
    );

    setAnalyzing(false);

    setError(
      requestError.message ||
        "진단을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요."
    );
  }
}

  if (analyzing) {
    return <LoadingScreen />;
  }

  return (
    <main className="daily-check-page">
      <section className="daily-check-content">
        <p className="daily-check-brand">
          Not Today
        </p>

        <h1>오늘의 상태를 알려주세요.</h1>

        <p className="daily-check-description">
          AI가 오늘의 컨디션을 분석해 드립니다.
        </p>

        <article className="daily-question-card energy-card">
          <h2>
            1. 오늘의 에너지는 어떠신가요?
          </h2>

          <div className="energy-option-list">
            {ENERGY_OPTIONS.map(
              ([
                value,
                label,
                icon,
                selectedIcon,
              ]) => {
                const selected = energy === value;

                return (
                  <button
                    key={value}
                    type="button"
                    className={`energy-option ${
                      selected ? "selected" : ""
                    }`}
                    aria-pressed={selected}
                    aria-label={`오늘의 에너지: ${label}`}
                    onClick={() => {
                      setEnergy(value);
                      setError("");
                    }}
                  >
                    <img
                      className="energy-option-icon"
                      src={
                        selected
                          ? selectedIcon
                          : icon
                      }
                        aria-hidden="true"
                    />

                    <span>{label}</span>
                  </button>
                );
              }
            )}
          </div>
        </article>

        <article className="daily-question-card sleep-card">
          <h2>
            2. 어젯밤 수면 시간은 어떠셨나요?
          </h2>

          <div className="sleep-display">
            <strong>{Math.floor(sleep)}</strong>
            <span>시간</span>

            <strong>
              {sleep % 1 === 0 ? "00" : "30"}
            </strong>
            <span>분</span>
          </div>

          <input
            type="range"
            min="0"
            max="12"
            step="0.5"
            value={sleep}
            aria-label="어젯밤 수면 시간"
            onChange={(event) => {
              setSleep(Number(event.target.value));
              setError("");
            }}
          />

          <div className="sleep-range-labels">
            <span>0</span>
            <span>3</span>
            <span>6</span>
            <span>9</span>
            <span>12+</span>
          </div>
        </article>

        <article className="daily-question-card">
          <h2>
            3. 오늘 피부 상태는 어떠신가요?
          </h2>

          <div className="daily-choice-list skin-list">
            {SKIN_OPTIONS.map(([value, label]) => (
              <ChoiceButton
                key={value}
                value={value}
                label={label}
                selected={skin === value}
                onClick={(selectedValue) => {
                  setSkin(selectedValue);
                  setError("");
                }}
              />
            ))}
          </div>
        </article>

        <article className="daily-question-card">
          <h2>
            4. 오늘 관리에 사용 가능한 시간은
            얼마인가요?
          </h2>

          <div className="daily-choice-list time-list">
            {TIME_OPTIONS.map(([value, label]) => (
              <ChoiceButton
                key={value}
                value={value}
                label={label}
                selected={availableTime === value}
                onClick={(selectedValue) => {
                  setAvailableTime(selectedValue);
                  setError("");
                }}
              />
            ))}
          </div>
        </article>

        <article className="daily-question-card">
          <h2>
            5. 오늘 하려고 하셨던 관리는
            무엇인가요?
          </h2>

          <div className="daily-choice-list care-list">
            {CARE_OPTIONS.map(([value, label]) => (
              <ChoiceButton
                key={value}
                value={value}
                label={label}
                selected={plannedCare.includes(
                  value
                )}
                onClick={togglePlannedCare}
              />
            ))}
          </div>
        </article>

        <article className="daily-question-card">
          <h2>
            6. 오늘 가장 힘들었던 것은
            무엇인가요?
          </h2>

          <div className="daily-choice-list difficulty-list">
            {DIFFICULTY_OPTIONS.map(
              ([value, label]) => (
                <ChoiceButton
                  key={value}
                  value={value}
                  label={label}
                  selected={difficulty === value}
                  onClick={selectDifficulty}
                />
              )
            )}
          </div>
        </article>

        {error && (
          <p
            className="daily-check-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          className="daily-analyze-button"
          type="button"
          disabled={analyzing}
          onClick={analyze}
        >
          AI 분석하기
        </button>
      </section>

      <BottomNavigation navigate={navigate} />
    </main>
  );
}