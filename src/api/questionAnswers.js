const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function saveQuestionAnswer(answer) {
  // 백엔드 주소가 없으면 브라우저에 임시 저장
  if (!API_BASE_URL) {
    const savedAnswers = JSON.parse(
      localStorage.getItem("questionAnswers") || "[]"
    );

    savedAnswers.push(answer);

    localStorage.setItem(
      "questionAnswers",
      JSON.stringify(savedAnswers)
    );

    return answer;
  }

  const response = await fetch(
    `${API_BASE_URL}/api/v1/question-answers`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(answer),
    }
  );

  if (!response.ok) {
    throw new Error(
      "답변을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요."
    );
  }

  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    return response.json();
  }

  return null;
}