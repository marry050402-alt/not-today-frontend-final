const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/$/, "");

export async function saveQuestionAnswer({
  userId,
  questionCode,
  answerValue,
  skipped,
}) {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/question-answers`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        questionCode,
        answerValue,
        skipped,
      }),
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.error ||
        `답변 저장에 실패했습니다. (${response.status})`
    );
  }

  return data;
}