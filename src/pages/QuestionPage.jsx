import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveQuestionAnswer } from "../api/questionAnswers.js";

const QUESTIONS = [
  {
    code: "LEAVE_WORK_TIME",
    title: "오늘 몇 시에 퇴근하시나요?",
    type: "time",
  },
  {
    code: "SLEEP_HOURS",
    title: "어젯밤에 몇 시간 주무셨나요?",
    type: "number",
    placeholder: "예: 7.5",
  },
  {
    code: "FATIGUE_LEVEL",
    title: "현재 피로도는 어느 정도인가요?",
    type: "select",
    options: [
      { value: "1", label: "1 · 전혀 피곤하지 않아요" },
      { value: "2", label: "2 · 조금 피곤해요" },
      { value: "3", label: "3 · 보통이에요" },
      { value: "4", label: "4 · 많이 피곤해요" },
      { value: "5", label: "5 · 매우 피곤해요" },
    ],
  },
  {
    code: "SKIN_CONDITION",
    title: "오늘 피부 상태는 어떠신가요?",
    type: "select",
    options: [
      { value: "DRY", label: "건조해요" },
      { value: "NORMAL", label: "보통이에요" },
      { value: "OILY", label: "유분이 많아요" },
      { value: "SENSITIVE", label: "민감해요" },
    ],
  },
  {
    code: "AVAILABLE_TIME",
    title: "오늘 관리에 사용할 수 있는 시간은 얼마나 되시나요?",
    type: "number",
    placeholder: "분 단위로 입력해 주세요. 예: 30",
  },
];

function QuestionPage() {
  const navigate = useNavigate();

  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const question = QUESTIONS[index];
  const userId = Number(localStorage.getItem("userId") || 1);

  const sendAnswer = async (skipped) => {
    if (!skipped && !value) {
      setError("답변을 입력하거나 건너뛰기를 선택해 주세요.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await saveQuestionAnswer({
        userId,
        questionCode: question.code,
        answerValue: skipped ? null : value,
        skipped,
      });

      if (index === QUESTIONS.length - 1) {
        navigate("/main");
      } else {
        setIndex(index + 1);
        setValue("");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="page">
      <section>
        <div className="progress">
          <span
            style={{
              width: `${((index + 1) / QUESTIONS.length) * 100}%`,
            }}
          />
        </div>

        <p className="label">
          QUESTION {index + 1} / {QUESTIONS.length}
        </p>

        <h1>{question.title}</h1>

        <div className="answer-area">
          {question.type === "select" ? (
            <div className="choice-grid">
              {question.options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={
                    value === option.value ? "choice active" : "choice"
                  }
                  onClick={() => setValue(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : (
            <input
              className="answer-input"
              type={question.type}
              step={question.type === "number" ? "0.5" : undefined}
              min={question.type === "number" ? "0" : undefined}
              value={value}
              placeholder={question.placeholder}
              onChange={(event) => setValue(event.target.value)}
            />
          )}

          {error && <p className="error">{error}</p>}
        </div>
      </section>

      <div className="bottom-actions">
        <button
          className="primary"
          type="button"
          disabled={saving}
          onClick={() => sendAnswer(false)}
        >
          {saving ? "저장 중입니다..." : "답변 저장하기"}
        </button>

        <button
          className="secondary"
          type="button"
          disabled={saving}
          onClick={() => sendAnswer(true)}
        >
          이 질문 건너뛰기
        </button>

        <button
          className="text-button"
          type="button"
          disabled={saving}
          onClick={() => navigate("/main")}
        >
          질문에 답하지 않고 메인으로 이동하기
        </button>
      </div>
    </main>
  );
}

export default QuestionPage;