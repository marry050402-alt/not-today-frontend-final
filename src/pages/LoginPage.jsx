import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./LoginPage.css";
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isValid =
    form.email.trim() !== "" &&
    form.password.trim() !== "";

  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setErrorMessage("");
  }

  async function handleSubmit(event) {
  event.preventDefault();

  if (!isValid || isLoading) return;

  setIsLoading(true);
  setErrorMessage("");

  try {

    const response = await fetch(
      `${API_BASE_URL}/api/v1/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "1",
        },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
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
      const validationMessage =
        data?.errors &&
        Object.values(data.errors)[0];

      throw new Error(
        validationMessage ||
          data?.message ||
          "이메일 또는 비밀번호를 확인해 주세요."
      );
    }

    if (!data?.accessToken) {
      throw new Error(
        "로그인 토큰을 전달받지 못했습니다."
      );
    }

    localStorage.setItem(
      "accessToken",
      data.accessToken
    );

    if (
      data.userId !== undefined &&
      data.userId !== null
    ) {
      localStorage.setItem(
        "userId",
        String(data.userId)
      );
    }

    if (data.nickname) {
      localStorage.setItem(
        "nickname",
        data.nickname
      );
    }

    if (data.subscriptionPlan) {
      localStorage.setItem(
        "subscriptionPlan",
        data.subscriptionPlan
      );
    }

    navigate("/main", {
      replace: true,
    });
  } catch (error) {
    setErrorMessage(
      error.message ||
        "로그인 중 오류가 발생했습니다."
    );
  } finally {
    setIsLoading(false);
  }
}

  return (
    <main className="login-page">
      <section className="login-container">
        <button
          className="login-close-button"
          type="button"
          onClick={() => navigate("/")}
          aria-label="로그인 화면 닫기"
        >
          ×
        </button>

        <header className="login-header">
          <h1>Not Today</h1>
          <p>
            회원 서비스 이용을 위해 로그인해 주세요.
          </p>
        </header>

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          <label className="login-field">
            <span>이메일</span>

            <input
              type="email"
              placeholder="이메일을 입력해 주세요."
              value={form.email}
              onChange={(event) =>
                updateForm("email", event.target.value)
              }
              autoComplete="email"
            />
          </label>

          <label className="login-field">
            <span>비밀번호</span>

            <input
              type="password"
              placeholder="비밀번호를 입력해 주세요."
              value={form.password}
              onChange={(event) =>
                updateForm(
                  "password",
                  event.target.value
                )
              }
              autoComplete="current-password"
            />
          </label>

          {errorMessage && (
            <p className="login-error-message">
              {errorMessage}
            </p>
          )}

          <button
            className="login-submit-button"
            type="submit"
            disabled={!isValid || isLoading}
          >
            {isLoading
              ? "로그인 중입니다..."
              : "로그인하기"}
          </button>
        </form>

        <p className="login-signup-guide">
          계정이 없으신가요?
          <Link to="/signup">회원가입</Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
