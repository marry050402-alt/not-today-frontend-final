import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

    // 로그인 백엔드 API가 나오기 전까지 임시로 질문 화면으로 이동
    navigate("/question");
  };

  return (
    <main className="page">
      <section>
        <p className="label">NOT TODAY</p>
        <h1>로그인</h1>
        <p className="description">
          기존 사용자라면 로그인해 주세요.
        </p>

        <form className="login-form" onSubmit={handleLogin}>
          <label htmlFor="email">이메일</label>
          <input
            id="email"
            type="email"
            placeholder="이메일을 입력해 주세요"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">비밀번호</label>
          <input
            id="password"
            type="password"
            placeholder="비밀번호를 입력해 주세요"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button className="start-button" type="submit">
            로그인
          </button>
        </form>
      </section>

      <section className="skip-area">
        <button
          className="skip-button"
          type="button"
          onClick={() => navigate("/question")}
        >
          로그인 건너뛰기
        </button>

        <button
          className="main-button"
          type="button"
          onClick={() => navigate("/main")}
        >
          질문 없이 메인으로 이동
        </button>
      </section>
    </main>
  );
}

export default LoginPage;