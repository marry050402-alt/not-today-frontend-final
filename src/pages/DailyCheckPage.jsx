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

function ChoiceButton({
  value,
  label,
  selected,
  disabled,
  onClick,
}) {
  return (
    <button
      type="button"
      className={`daily-choice ${
        selected ? "selected" : ""
      }`}
      aria-pressed={selected}
      disabled={disabled}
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


export default function DailyCheckPage() {
  const navigate = useNavigate();

  const [energy, setEnergy] = useState("");
  const [sleep, setSleep] = useState(9);
  const [skin, setSkin] = useState("");
  const [availableTime, setAvailableTime] =
    useState("");

  const [plannedCare, setPlannedCare] =
    useState([]);

  const [difficulty, setDifficulty] =
    useState("");

  const [savedResults, setSavedResults] =
    useState({});

  const [savingCode, setSavingCode] =
    useState("");

  const [analyzing, setAnalyzing] =
    useState(false);

  const [error, setError] = useState("");

async function saveSingleAnswer(
  questionCode,
  value,
  updateState
) {
  if (savingCode || analyzing) return;

  setSavingCode(questionCode);
  setError("");

  try {
    const savedResult =
      await saveQuestionAnswer({
        questionCode,
        answerValue: value,
        answerValues: null,
        skipped: false,
      });

    updateState(value);

    setSavedResults((current) => ({
      ...current,
      [questionCode]: savedResult,
    }));
  } catch (requestError) {
    setError(
      requestError.message ||
        "답변을 저장하지 못했습니다. 다시 선택해 주세요."
    );
  } finally {
    setSavingCode("");
  }
}

async function saveSleepAnswer(value) {
  await saveSingleAnswer(
    "LAST_NIGHT_SLEEP",
    String(value),
    () => {
      setSleep(value);
    }
  );
}

async function togglePlannedCare(value) {
  if (savingCode || analyzing) return;

  const nextValues = plannedCare.includes(value)
    ? plannedCare.filter(
        (item) => item !== value
      )
    : [...plannedCare, value];

  setSavingCode("TODAY_PLANNED_CARE");
  setError("");

  try {
    const savedResult =
      nextValues.length > 0
        ? await saveQuestionAnswer({
            questionCode:
              "TODAY_PLANNED_CARE",
            answerValue: null,
            answerValues: nextValues,
            skipped: false,
          })
        : await saveQuestionAnswer({
            questionCode:
              "TODAY_PLANNED_CARE",
            answerValue: null,
            answerValues: null,
            skipped: true,
          });

    setPlannedCare(nextValues);

    setSavedResults((current) => ({
      ...current,
      TODAY_PLANNED_CARE: savedResult,
    }));
  } catch (requestError) {
    setError(
      requestError.message ||
        "관리 항목을 저장하지 못했습니다. 다시 선택해 주세요."
    );
  } finally {
    setSavingCode("");
  }
}

async function selectDifficulty(value) {
  await saveSingleAnswer(
    "HARDEST_MOMENT",
    value,
    setDifficulty
  );
}

  async function analyze() {
  if (savingCode || analyzing) return;

  const requiredQuestionCodes = [
    "TODAY_ENERGY",
    "LAST_NIGHT_SLEEP",
    "SKIN_STATUS",
    "CARE_AVAILABLE_TIME",
    "TODAY_PLANNED_CARE",
    "HARDEST_MOMENT",
  ];

  const hasMissingAnswer =
  requiredQuestionCodes.some(
    (questionCode) =>
      !savedResults[questionCode]
  ) ||
  !energy ||
  !skin ||
  !availableTime ||
  plannedCare.length === 0 ||
  !difficulty;

  if (hasMissingAnswer) {
    setError(
      "모든 문항에 답변하신 후 분석을 진행해 주세요."
    );
    return;
  }

  setAnalyzing(true);
  setError("");

  window.setTimeout(() => {
    navigate("/route", {
      replace: true,
      state: {
        dailyDiagnosisCompleted: true,
        plannedCare,
        difficulty,
      },
    });
  }, 1000);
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
                    disabled={Boolean(savingCode) || analyzing}
                    className={`energy-option ${
                      selected ? "selected" : ""
                    }`}
                    aria-pressed={selected}
                    aria-label={`오늘의 에너지: ${label}`}
                    onClick={() => 
                      saveSingleAnswer(
                        "TODAY_ENERGY",
                        value,
                        setEnergy
                      )
                    }
                  >
                    <img
                      className="energy-option-icon"
                      src={
                        selected
                          ? selectedIcon
                          : icon
                      }
                        alt=""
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
  disabled={Boolean(savingCode) || analyzing}
  aria-label="어젯밤 수면 시간"
  onChange={(event) => {
    setSleep(Number(event.target.value));
    setError("");
  }}
  onPointerUp={(event) =>
    saveSleepAnswer(
      Number(event.currentTarget.value)
    )
  }
  onKeyUp={(event) =>
    saveSleepAnswer(
      Number(event.currentTarget.value)
    )
  }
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
                disabled={Boolean(savingCode) || analyzing}
                onClick={(selectedValue) =>
                  saveSingleAnswer(
                    "SKIN_STATUS",
                    selectedValue,
                    setSkin
                  )
                }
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
                disabled={Boolean(savingCode) || analyzing}
                onClick={(selectedValue) =>
                  saveSingleAnswer(
                    "CARE_AVAILABLE_TIME",
                    selectedValue,
                    setAvailableTime
                  )
                }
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
                disabled={Boolean(savingCode) || analyzing}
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
                  disabled={Boolean(savingCode) || analyzing}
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
            disabled={
              analyzing || Boolean(savingCode)
            }
            onClick={analyze}
          >
            {savingCode
              ? "답변을 저장하고 있습니다..."
              : analyzing
                ? "분석 화면으로 이동하고 있습니다..."
                : "AI 분석하기"}
          </button>
      </section>

      <BottomNavigation navigate={navigate} />
    </main>
  );
}