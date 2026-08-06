import { useState } from "react";
import { useNavigate } from "react-router-dom";

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");

  const handleSignup = (event) => {
    event.preventDefault();

    // 회원가입 API가 완성되기 전까지 임시로 질문 화면으로 이동
    navigate("/question");
  };

  return (
    <main className="page">
      <section>
        <p className="label">NOT TODAY</p>
        <h1>회원가입</h1>
        <p className="description">
          처음 방문했다면 정보를 입력해 주세요.
        </p>

        <form className="login-form" onSubmit={handleSignup}>
          <label htmlFor="nickname">닉네임</label>
          <input
            id="nickname"
            type="text"
            placeholder="닉네임을 입력해 주세요"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            required
          />

          <label htmlFor="signup-email">이메일</label>
          <input
            id="signup-email"
            type="email"
            placeholder="이메일을 입력해 주세요"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="signup-password">비밀번호</label>
          <input
            id="signup-password"
            type="password"
            placeholder="비밀번호를 입력해 주세요"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <button className="start-button" type="submit">
            가입하고 질문 시작하기
          </button>
        </form>
      </section>

      <section className="skip-area">
        <button
          className="skip-button"
          type="button"
          onClick={() => navigate("/question")}
        >
          회원가입 건너뛰기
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

export default SignupPage;