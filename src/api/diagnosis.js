const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

export async function saveQuestionAnswer(answer) {
  const accessToken =
    localStorage.getItem("accessToken");

  if (!accessToken) {
    throw new Error(
      "로그인 정보가 없습니다. 다시 로그인해 주세요."
    );
  }

  const requestUrl =
    `${API_BASE_URL}/api/v1/diagnosis/answers`;

  // 사용자 ID는 JWT에서 확인하므로 요청 본문에서 제외합니다.
  const { userId, ...answerWithoutUserId } = answer;

  const requestBody = {
    questionCode: answerWithoutUserId.questionCode,
    answerValue:
      answerWithoutUserId.answerValue ?? null,
    answerValues:
      answerWithoutUserId.answerValues ?? null,
    skipped:
      answerWithoutUserId.skipped ?? false,
  };

  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(requestBody),
  });

  const responseText = await response.text();

  let responseData = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = null;
    }
  }

  if (!response.ok) {
    console.error(
      "답변 저장 요청에 실패했습니다.",
      {
        requestUrl,
        status: response.status,
        responseData,
      }
    );

    if (response.status === 401) {
      throw new Error(
        "로그인이 만료되었습니다. 다시 로그인해 주세요."
      );
    }

    if (response.status === 404) {
      throw new Error(
        `API 주소를 찾을 수 없습니다: ${requestUrl}`
      );
    }

    const validationMessage =
      responseData?.errors &&
      Object.values(responseData.errors)[0];

    throw new Error(
      validationMessage ||
        responseData?.message ||
        `답변을 저장하지 못했습니다. (${response.status})`
    );
  }

  return responseData;
}