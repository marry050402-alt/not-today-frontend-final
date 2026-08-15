const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";
const QUESTION_ANSWER_PATH = "/api/v1/question-answers";

export async function saveQuestionAnswer({
  questionCode,
  answerValue,
  skipped,
}) {
  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    throw new Error("로그인이 필요합니다.");
  }

  const response = await fetch(
    `${API_BASE_URL}${QUESTION_ANSWER_PATH}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        questionCode,
        answerValue,
        skipped,
      }),
    }
  );

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.message ?? "답변을 저장하지 못했습니다."
    );
  }

  return data;
}
