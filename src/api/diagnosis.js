const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function saveQuestionAnswer(answer) {
  if (!API_BASE_URL) {
    throw new Error(
      "백엔드 서버 주소가 설정되지 않았습니다."
    );
  }

  const accessToken =
    localStorage.getItem("accessToken");

  if (!accessToken) {
    throw new Error(
      "로그인 정보가 없습니다. 다시 로그인해 주세요."
    );
  }

  const requestUrl =
    `${API_BASE_URL}/api/v1/question-answers`;

  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(answer),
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
    console.error("답변 저장 요청에 실패했습니다.", {
      requestUrl,
      status: response.status,
      responseData,
    });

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

    throw new Error(
      responseData?.message ||
        `답변을 저장하지 못했습니다. (${response.status})`
    );
  }

  return responseData;
}
