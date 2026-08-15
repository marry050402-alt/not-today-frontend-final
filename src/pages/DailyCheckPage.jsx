import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeDiagnosis, getQuestionAnswers, saveQuestionAnswer } from "../api/diagnosis.js";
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

function SkipQuestionButton({ skipped, disabled, onClick }) {
  return (
    <button
      type="button"
      className={`daily-skip-button ${skipped ? "selected" : ""}`}
      disabled={disabled}
      onClick={onClick}
    >
      {skipped ? "건너뛴 질문입니다" : "이 질문 건너뛰기"}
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

  useEffect(() => {
    let active = true;

    getQuestionAnswers("daily")
      .then((data) => {
        if (!active) return;

        const restoredResults = {};
        for (const answer of data?.answers || []) {
          restoredResults[answer.questionCode] = answer;

          if (answer.skipped) continue;

          switch (answer.questionCode) {
            case "TODAY_ENERGY":
              setEnergy(answer.answerValue || "");
              break;
            case "LAST_NIGHT_SLEEP":
              setSleep(Number(answer.answerValue) || 0);
              break;
            case "SKIN_STATUS":
              setSkin(answer.answerValue || "");
              break;
            case "CARE_AVAILABLE_TIME":
              setAvailableTime(answer.answerValue || "");
              break;
            case "TODAY_PLANNED_CARE":
              setPlannedCare(answer.answerValues || []);
              break;
            case "HARDEST_MOMENT":
              setDifficulty(answer.answerValue || "");
              break;
            default:
              break;
          }
        }
        setSavedResults(restoredResults);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "저장된 오늘 답변을 불러오지 못했습니다.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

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

async function skipQuestion(questionCode, resetState) {
  if (savingCode || analyzing) return;

  setSavingCode(questionCode);
  setError("");

  try {
    const savedResult = await saveQuestionAnswer({
      questionCode,
      answerValue: null,
      answerValues: null,
      skipped: true,
    });

    resetState();
    setSavedResults((current) => ({
      ...current,
      [questionCode]: savedResult,
    }));
  } catch (requestError) {
    setError(requestError.message || "질문을 건너뛰지 못했습니다.");
  } finally {
    setSavingCode("");
  }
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

  setError("");

  try {
    let currentSavedResults = {
      ...savedResults,
    };

    /*
     * 수면 시간은 화면에 기본값이 표시되므로,
     * 사용자가 슬라이더를 움직이지 않았더라도
     * 분석 전에 현재 값을 저장해 드립니다.
     */
    if (
      !Object.hasOwn(
        currentSavedResults,
        "LAST_NIGHT_SLEEP"
      )
    ) {
      setSavingCode("LAST_NIGHT_SLEEP");

      const savedSleepResult =
        await saveQuestionAnswer({
          questionCode: "LAST_NIGHT_SLEEP",
          answerValue: String(sleep),
          answerValues: null,
          skipped: false,
        });

      currentSavedResults = {
        ...currentSavedResults,
        LAST_NIGHT_SLEEP: savedSleepResult,
      };

      setSavedResults(currentSavedResults);
      setSavingCode("");
    }

    const hasMissingAnswer =
      requiredQuestionCodes.some(
        (questionCode) =>
          !Object.hasOwn(
            currentSavedResults,
            questionCode
          )
      );

    if (hasMissingAnswer) {
      setError(
        "모든 문항에 답하거나 건너뛴 후 분석을 진행해 주세요."
      );
      return;
    }

    const hasAnsweredQuestion =
      requiredQuestionCodes.some(
        (questionCode) =>
          currentSavedResults[questionCode]
            ?.skipped === false
      );

    if (!hasAnsweredQuestion) {
      localStorage.removeItem(
        "dailyDiagnosisResult"
      );

      navigate("/main", {
        replace: true,
      });

      return;
    }

    setAnalyzing(true);

    const result = await analyzeDiagnosis();

    localStorage.setItem(
      "dailyDiagnosisResult",
      JSON.stringify(result)
    );

    navigate("/route", {
      replace: true,
      state: {
        dailyDiagnosisCompleted: true,
        plannedCare,
        difficulty,
      },
    });
  } catch (requestError) {
    setAnalyzing(false);
    setSavingCode("");

    setError(
      requestError.message ||
        "오늘의 진단을 분석하지 못했습니다. 다시 시도해 주세요."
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
          <SkipQuestionButton
            skipped={savedResults.TODAY_ENERGY?.skipped === true}
            disabled={Boolean(savingCode) || analyzing}
            onClick={() => skipQuestion("TODAY_ENERGY", () => setEnergy(""))}
          />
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
          <SkipQuestionButton
            skipped={savedResults.LAST_NIGHT_SLEEP?.skipped === true}
            disabled={Boolean(savingCode) || analyzing}
            onClick={() => skipQuestion("LAST_NIGHT_SLEEP", () => setSleep(9))}
          />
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
          <SkipQuestionButton
            skipped={savedResults.SKIN_STATUS?.skipped === true}
            disabled={Boolean(savingCode) || analyzing}
            onClick={() => skipQuestion("SKIN_STATUS", () => setSkin(""))}
          />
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
          <SkipQuestionButton
            skipped={savedResults.CARE_AVAILABLE_TIME?.skipped === true}
            disabled={Boolean(savingCode) || analyzing}
            onClick={() => skipQuestion("CARE_AVAILABLE_TIME", () => setAvailableTime(""))}
          />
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
          <SkipQuestionButton
            skipped={savedResults.TODAY_PLANNED_CARE?.skipped === true}
            disabled={Boolean(savingCode) || analyzing}
            onClick={() => skipQuestion("TODAY_PLANNED_CARE", () => setPlannedCare([]))}
          />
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
          <SkipQuestionButton
            skipped={savedResults.HARDEST_MOMENT?.skipped === true}
            disabled={Boolean(savingCode) || analyzing}
            onClick={() => skipQuestion("HARDEST_MOMENT", () => setDifficulty(""))}
          />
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
