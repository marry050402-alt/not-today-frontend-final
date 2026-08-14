import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./SignupPage.css";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function SignupPage() {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  const birthYears = Array.from(
  { length: currentYear - 1900 + 1 },
  (_, index) => String(currentYear - index)
);

  const genderOptions = [
    { value: "FEMALE", label: "여성" },
    { value: "MALE", label: "남성" },
    { value: "OTHER", label: "선택안함" },
  ];

  const [form, setForm] = useState({
    email: "",
    nickname: "",
    password: "",
    passwordConfirm: "",
    birthYear: "",
    gender: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pickerType, setPickerType] = useState(null);
  const [temporaryValue, setTemporaryValue] = useState("");

  const isValid =
    form.email.trim() !== "" &&
    form.nickname.trim() !== "" &&
    form.password.length >= 8 &&
    form.passwordConfirm !== "" &&
    form.birthYear !== "" &&
    form.gender !== "";

  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setError("");
  }

  function openPicker(type) {
    setPickerType(type);

    if (type === "birthYear") {
      setTemporaryValue(
        form.birthYear || String(currentYear - 20)
      );
    }

    if (type === "gender") {
      setTemporaryValue(form.gender || "FEMALE");
    }
  }

  function closePicker() {
    setPickerType(null);
    setTemporaryValue("");
  }

  function applyPickerValue() {
    if (!pickerType || !temporaryValue) return;

    updateForm(pickerType, temporaryValue);
    closePicker();
  }

  function getGenderLabel(value) {
    const selectedGender = genderOptions.find(
      (option) => option.value === value
    );

    return selectedGender?.label || "";
  }

  async function handleSubmit(event) {
  event.preventDefault();

  if (!isValid || isLoading) {
    setError("모든 정보를 입력해 주세요.");
    return;
  }

  if (form.nickname.trim().length < 2) {
    setError("닉네임은 2자 이상 입력해 주세요.");
    return;
  }

  if (form.password !== form.passwordConfirm) {
    setError("비밀번호가 일치하지 않습니다.");
    return;
  }

  setIsLoading(true);
  setError("");

  try {
    const API_BASE_URL =
      import.meta.env.VITE_API_BASE_URL ||
      `${API_BASE_URL}/api/v1/auth/signup`

    const response = await fetch(
      `${API_BASE_URL}/api/v1/auth/signup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nickname: form.nickname.trim(),
          email: form.email.trim(),
          gender: form.gender,
          birthYear: Number(form.birthYear),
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
      const validationMessage = data?.errors
        ? Object.values(data.errors).join(" ")
        : "";

      throw new Error(
        validationMessage ||
          data?.message ||
          "회원가입에 실패했습니다."
      );
    }

    if (!data?.accessToken) {
      throw new Error(
        "회원가입 토큰을 전달받지 못했습니다."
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

    localStorage.setItem(
      "nickname",
      data.nickname || form.nickname.trim()
    );

    localStorage.setItem(
      "subscriptionPlan",
      data.subscriptionPlan || "FREE"
    );

    localStorage.setItem(
      "accountCreatedAt",
      new Date().toISOString()
    );

    navigate("/question", {
      replace: true,
    });
  } catch (requestError) {
    setError(
      requestError.message ||
        "회원가입 중 오류가 발생했습니다."
    );
  } finally {
    setIsLoading(false);
  }
}

  const pickerOptions =
    pickerType === "birthYear"
      ? birthYears.map((year) => ({
          value: year,
          label: `${year}년`,
        }))
      : genderOptions;

  return (
    <main className="signup-page">
      <section className="signup-container">
        <button
          className="signup-close-button"
          type="button"
          onClick={() => navigate("/")}
          aria-label="회원가입 화면 닫기"
        >
          ×
        </button>

        <header className="signup-header">
          <h1>Not Today</h1>
          <p>회원가입을 위해 정보를 입력해 주세요.</p>
        </header>

        <form className="signup-form" onSubmit={handleSubmit}>
          <label className="signup-field">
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

          <label className="signup-field">
            <span>닉네임</span>

            <input
              type="text"
              placeholder="닉네임을 입력해 주세요."
              value={form.nickname}
              onChange={(event) =>
                updateForm("nickname", event.target.value)
              }
              autoComplete="nickname"
            />
          </label>

          <label className="signup-field">
            <span>비밀번호</span>

            <input
              type="password"
              placeholder="8자 이상 입력해 주세요."
              value={form.password}
              onChange={(event) =>
                updateForm("password", event.target.value)
              }
              autoComplete="new-password"
            />
          </label>

          <label className="signup-field">
            <span>비밀번호 확인</span>

            <input
              type="password"
              placeholder="비밀번호를 다시 입력해 주세요."
              value={form.passwordConfirm}
              onChange={(event) =>
                updateForm(
                  "passwordConfirm",
                  event.target.value
                )
              }
              autoComplete="new-password"
            />
          </label>

          <div className="signup-row">
            <div className="signup-picker-field">
              <span>출생연도</span>

              <button
                type="button"
                className={
                  form.birthYear
                    ? "signup-picker-button selected"
                    : "signup-picker-button"
                }
                onClick={() => openPicker("birthYear")}
              >
                {form.birthYear
                  ? `${form.birthYear}년`
                  : "선택"}

                <span className="picker-arrow">⌄</span>
              </button>
            </div>

            <div className="signup-picker-field">
              <span>성별</span>

              <button
                type="button"
                className={
                  form.gender
                    ? "signup-picker-button selected"
                    : "signup-picker-button"
                }
                onClick={() => openPicker("gender")}
              >
                {form.gender
                  ? getGenderLabel(form.gender)
                  : "선택"}

                <span className="picker-arrow">⌄</span>
              </button>
            </div>
          </div>

          {error && (
            <p className="signup-error">{error}</p>
          )}

          <button
            className="signup-submit-button"
            type="submit"
            disabled={!isValid || isLoading}
          >
            {isLoading
              ? "회원가입 중입니다..."
              : "회원가입하기"}
          </button>
        </form>

        <p className="signup-login-guide">
          계정이 있으신가요?
          <Link to="/login">로그인</Link>
        </p>

        {pickerType && (
          <div
            className="picker-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closePicker();
              }
            }}
          >
            <div
              className="picker-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={
                pickerType === "birthYear"
                  ? "출생연도 선택"
                  : "성별 선택"
              }
            >
              <div className="picker-handle" />

              <div className="picker-header">
                <button
                  type="button"
                  className="picker-cancel"
                  onClick={closePicker}
                >
                  취소
                </button>

                <strong>
                  {pickerType === "birthYear"
                    ? "출생연도"
                    : "성별"}
                </strong>

                <button
                  type="button"
                  className="picker-complete"
                  onClick={applyPickerValue}
                >
                  완료
                </button>
              </div>

              <div className="picker-options">
                {pickerOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={
                      temporaryValue === option.value
                        ? "picker-option active"
                        : "picker-option"
                    }
                    onClick={() =>
                      setTemporaryValue(option.value)
                    }
                  >
                    {option.label}

                    {temporaryValue === option.value && (
                      <span className="picker-check">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default SignupPage;