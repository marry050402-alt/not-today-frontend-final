import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./LoginPage.css";

function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const isValid =
    form.email.trim() !== "" && form.password.trim() !== "";

  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!isValid) return;

    // 로그인 API가 연결되기 전 임시 사용자 ID
    localStorage.setItem("userId", "1");

    navigate("/questions");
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
          <p>회원 서비스 이용을 위해 로그인해주세요.</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-field">
            <span>이메일</span>

            <input
              type="email"
              placeholder="이메일을 입력해주세요."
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
              placeholder="비밀번호를 입력해주세요."
              value={form.password}
              onChange={(event) =>
                updateForm("password", event.target.value)
              }
              autoComplete="current-password"
            />
          </label>

          <button
            className="login-submit-button"
            type="submit"
            disabled={!isValid}
          >
            로그인하기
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