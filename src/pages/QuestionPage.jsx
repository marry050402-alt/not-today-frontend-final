import { getQuestionAnswers, saveQuestionAnswer } from "../api/diagnosis.js";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./QuestionPage.css";

const frequencyOptions = [
  { value: "ZERO", label: "0회" },
  { value: "ONE", label: "1회" },
  { value: "TWO", label: "2회" },
  { value: "THREE", label: "3회" },
  { value: "FOUR_PLUS", label: "4회 이상" },
];

const STEPS = [
  {
    title: "평소 운동 습관을\n알려주세요",
    description: "평소와 가장 가까운 습관을 선택해주세요.",
    questions: [
      {
        code: "STRENGTH_TRAINING",
        title: "근력운동",
        icon: "/icons/biceps-flexed.svg",
        type: "single",
        options: frequencyOptions,
      },
      {
        code: "CARDIO",
        title: "유산소",
        icon: "/icons/workout-run.svg",
        type: "single",
        options: frequencyOptions,
      },
      {
        code: "STRETCHING",
        title: "스트레칭",
        icon: "/icons/workout-stretching.svg",
        type: "single",
        options: frequencyOptions,
      },
    ],
  },
  {
    title: "평소 피부 상태를\n알려주세요",
    description: "평소와 가장 가까운 습관을 선택해주세요.",
    questions: [
      {
        code: "SKIN_TYPE",
        title: "피부타입",
        icon: "/icons/wudu.svg",
        type: "single",
        options: [
          { value: "DRY", label: "건성" },
          { value: "OILY", label: "지성" },
          { value: "COMBINATION", label: "복합성" },
          { value: "UNKNOWN", label: "잘 모르겠어요" },
        ],
      },
      {
        code: "SKIN_CONCERN",
        title: "피부고민",
        icon: "/icons/body-soap.svg",
        type: "multiple",
        note: "중복선택 가능",
        options: [
          { value: "DRYNESS", label: "건조함" },
          { value: "ACNE", label: "여드름" },
          { value: "SENSITIVE", label: "민감함" },
          { value: "SEBUM", label: "피지" },
          { value: "PORES", label: "모공" },
          { value: "ELASTICITY", label: "탄력" },
        ],
      },
      {
        code: "SKINCARE_FREQUENCY",
        title: "피부관리",
        icon: "/icons/ai-magic.svg",
        type: "single",
        options: [
          { value: "ZERO", label: "0회" },
          { value: "MONTHLY_ONE", label: "월 1회" },
          { value: "MONTHLY_TWO_THREE", label: "월 2~3회" },
          { value: "WEEKLY_ONE_PLUS", label: "주 1회 이상" },
        ],
      },
    ],
  },
  {
    title: "평소 생활 습관을\n알려주세요",
    description: "평소와 가장 가까운 습관을 선택해주세요.",
    questions: [
      {
        code: "SUPPLEMENTS",
        title: "영양제",
        icon: "/icons/pill.svg",
        type: "multiple",
        note: "중복선택 가능",
        options: [
          { value: "VITAMIN_D", label: "비타민D" },
          { value: "VITAMIN_C", label: "비타민C" },
          { value: "OMEGA_3", label: "오메가3" },
          { value: "NONE", label: "먹지않음" },
        ],
      },
      {
        code: "WATER_INTAKE",
        title: "하루 수분 섭취",
        icon: "/icons/droplets.svg",
        type: "single",
        options: [
          { value: "UNDER_500ML", label: "500mL 미만" },
          { value: "500ML", label: "500mL" },
          { value: "1L", label: "1L" },
          { value: "1_5L_PLUS", label: "1.5L 이상" },
        ],
      },
    ],
  },
];

function QuestionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextScreen = searchParams.get("next") || "complete";

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const step = STEPS[stepIndex];

  useEffect(() => {
    let active = true;

    getQuestionAnswers("weekly")
      .then((data) => {
        if (!active) return;

        const restored = {};
        for (const answer of data?.answers || []) {
          if (answer.skipped) continue;
          restored[answer.questionCode] =
            answer.answerValues?.length > 0
              ? answer.answerValues
              : answer.answerValue;
        }
        setAnswers(restored);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "저장된 주간 답변을 불러오지 못했습니다.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function selectAnswer(question, value) {
  if (isSaving) return;

  setError("");

  const previousAnswer = answers[question.code];

  let nextAnswer = value;

  if (question.type === "multiple") {
    const selectedValues = Array.isArray(
      previousAnswer
    )
      ? previousAnswer
      : [];

    if (value === "NONE") {
      nextAnswer = selectedValues.includes("NONE")
        ? []
        : ["NONE"];
    } else {
      const valuesWithoutNone =
        selectedValues.filter(
          (selectedValue) =>
            selectedValue !== "NONE"
        );

      nextAnswer = valuesWithoutNone.includes(value)
        ? valuesWithoutNone.filter(
            (selectedValue) =>
              selectedValue !== value
          )
        : [...valuesWithoutNone, value];
    }
  }

  setAnswers((current) => ({
    ...current,
    [question.code]: nextAnswer,
  }));

  setIsSaving(true);

  try {
    if (
      question.type === "multiple" &&
      nextAnswer.length === 0
    ) {
      await saveQuestionAnswer({
        questionCode: question.code,
        answerValue: null,
        answerValues: null,
        skipped: true,
      });
    } else if (question.type === "multiple") {
      await saveQuestionAnswer({
        questionCode: question.code,
        answerValue: null,
        answerValues: nextAnswer,
        skipped: false,
      });
    } else {
      await saveQuestionAnswer({
        questionCode: question.code,
        answerValue: nextAnswer,
        answerValues: null,
        skipped: false,
      });
    }

    const nextAnswers = {
      ...answers,
      [question.code]: nextAnswer,
    };

    localStorage.setItem(
      "onboardingAnswers",
      JSON.stringify(nextAnswers)
    );
  } catch (requestError) {
    setAnswers((current) => {
      const restoredAnswers = {
        ...current,
      };

      if (previousAnswer === undefined) {
        delete restoredAnswers[question.code];
      } else {
        restoredAnswers[question.code] =
          previousAnswer;
      }

      return restoredAnswers;
    });

    setError(
      requestError.message ||
        "답변을 저장하지 못했습니다. 다시 선택해 주세요."
    );
  } finally {
    setIsSaving(false);
  }
}

  function isSelected(question, value) {
    const answer = answers[question.code];

    if (question.type === "multiple") {
      return Array.isArray(answer) && answer.includes(value);
    }

    return answer === value;
  }

  function hasAnswered(question) {
    const answer = answers[question.code];

    if (question.type === "multiple") {
      return Array.isArray(answer) && answer.length > 0;
    }

    return Boolean(answer);
  }

  async function moveToNextStep(
  skipValidation = false
) {
  if (isSaving) return;

  if (!skipValidation) {
    const missingAnswer = step.questions.some(
      (question) => !hasAnswered(question)
    );

    if (missingAnswer) {
      setError("모든 항목을 선택해 주세요.");
      return;
    }
  }

  setIsSaving(true);
  setError("");

  try {
    const requests = step.questions.map(
  (question) => {
    const answer = answers[question.code];
    const answered = hasAnswered(question);

    // 답하지 않은 문항만 건너뛰기로 저장합니다.
    if (skipValidation && !answered) {
      return saveQuestionAnswer({
        questionCode: question.code,
        answerValue: null,
        answerValues: null,
        skipped: true,
      });
    }

    if (question.type === "multiple") {
      return saveQuestionAnswer({
        questionCode: question.code,
        answerValue: null,
        answerValues: answer,
        skipped: false,
      });
    }

    return saveQuestionAnswer({
      questionCode: question.code,
      answerValue: answer,
      answerValues: null,
      skipped: false,
    });
  }
);

    await Promise.all(requests);

    localStorage.setItem(
      "onboardingAnswers",
      JSON.stringify(answers)
    );

    if (stepIndex === STEPS.length - 1) {
      localStorage.setItem(
        "lastBasicDiagnosisDate",
        new Date().toISOString()
      );

      const nextPath =
        nextScreen === "daily"
          ? "/daily-check"
          : nextScreen === "main"
            ? "/main"
            : "/complete";

      navigate(nextPath, { replace: true });

      return;
    }

    setStepIndex((current) => current + 1);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  } catch (requestError) {
    setError(
      requestError.message ||
        "답변을 저장하지 못했습니다. 다시 시도해 주세요."
    );
  } finally {
    setIsSaving(false);
  }
}

  return (
    <main className="question-page">
      <div className="question-progress">
        <span
          className="question-progress-bar"
          style={{
            transform: `translateX(${stepIndex * 100}%)`,
          }}
        />
      </div>

      <header className="question-header">
        <h1>{step.title}</h1>
      </header>

      <section className="question-content">
        <p className="question-guide">{step.description}</p>

        <div className="question-card-list">
          {step.questions.map((question) => (
            <article
              className="question-card"
              key={question.code}
            >
              <div className="question-card-title">
                <img
                  className="question-card-icon"
                  src={question.icon}
                  alt=""
                  aria-hidden="true"
                />

                <strong>{question.title}</strong>

                <span className="weekly-question-badge">
                  주간 질문
                </span>

                {question.note && (
                  <small>{question.note}</small>
                )}
              </div>

              <div className="question-options">
                {question.options.map((option) => {
                  const selected = isSelected(
                    question,
                    option.value
                  );

                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isSaving}
                      className={
                        selected
                          ? "question-option selected"
                          : "question-option"
                      }
                      onClick={() =>
                        selectAnswer(question, option.value)
                      }
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        {error && (
          <p className="question-error" role="alert">
            {error}
          </p>
        )}
      </section>

      <footer className="question-actions">
        <button
          className="question-next-button"
          type="button"
          disabled={isSaving}
          onClick={() => moveToNextStep(false)}
        >
          {isSaving ? "처리 중입니다..." : "다음"}
        </button>

        <button
          className="question-skip-button"
          type="button"
          disabled={isSaving}
          onClick={() => moveToNextStep(true)}
        >
          나중에 설정하기 건너뛰기
        </button>
      </footer>
    </main>
  );
}

export default QuestionPage;
