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
  const { userId: _userId, ...answerWithoutUserId } = answer;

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
      "ngrok-skip-browser-warning": "1",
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

export async function getQuestionAnswers(scope = "daily") {
  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    throw new Error("로그인 정보가 없습니다. 다시 로그인해 주세요.");
  }

  const normalizedScope = scope === "weekly" ? "weekly" : "daily";
  const response = await fetch(
    `${API_BASE_URL}/api/v1/diagnosis/answers/${normalizedScope}`,
    {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "ngrok-skip-browser-warning": "1",
      },
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `저장된 ${normalizedScope === "weekly" ? "주간" : "일간"} 답변을 불러오지 못했습니다.`
    );
  }

  return data;
}

async function requestAuthenticated(path, options = {}) {
  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    throw new Error("로그인 정보가 없습니다. 다시 로그인해 주세요.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
      Authorization: `Bearer ${accessToken}`,
      "ngrok-skip-browser-warning": "1",
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    localStorage.removeItem("accessToken");
    throw new Error("로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }

  if (!response.ok) {
    throw new Error(data?.message || "요청을 처리하지 못했습니다.");
  }

  return data;
}

export function analyzeDiagnosis() {
  return requestAuthenticated("/api/v1/diagnosis/analysis", {
    method: "POST",
  });
}

export function getTodayAnalysis() {
  return requestAuthenticated("/api/v1/diagnosis/analysis");
}

export function getHomeSummary() {
  return requestAuthenticated("/api/v1/home/summary");
}
