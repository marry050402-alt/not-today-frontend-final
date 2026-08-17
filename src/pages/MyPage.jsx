import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import profileCharacter from "../assets/my/analysis-loading-character.png";

import reservationIcon from "../assets/my/icons/icon-예약.svg";
import resetIcon from "../assets/my/icons/icon-초기화.svg";
import securityIcon from "../assets/my/icons/icon-개인정보.svg";
import logoutIcon from "../assets/my/icons/icon-로그아웃.svg";
import arrowIcon from "../assets/my/icons/arrow-left-01.svg";
import crownIcon from "../assets/my/icons/crown-03.svg";
import memoryIcon from "../assets/my/icons/icon-container.svg";

import "./MyPage.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

const NAV_ITEMS = [
  {
    label: "홈",
    icon: "/icons/home-01.svg",
    path: "/main",
  },
  {
    label: "진단",
    icon: "/icons/note.svg",
    path: "/diagnosis",
  },
  {
    label: "루트",
    icon: "/icons/plant-04.svg",
    path: "/route",
  },
  {
    label: "리포트",
    icon: "/icons/align-bottom.svg",
    path: "/report",
  },
  {
    label: "마이",
    icon: "/icons/user-02.svg",
    path: "/my",
  },
];

const MODAL_CONTENT = {
  premium: {
    title: (
      <>
        더 편한 뷰티 루트를
        <br />
        준비하고 있어요
      </>
    ),
    paragraphs: [
      <>
        현재는 AI가 나에게 맞는
        <br />
        병원 케어와 뷰티 제품을 추천드려요.
      </>,
      <>
        추후 제휴 서비스 연동을 통해
        <br />
        추천부터{" "}
        <strong>
          예약·구매까지 한 번에
        </strong>
        <br />
        이어질 수 있도록 확장할 예정이에요.
      </>,
    ],
  },

  reservation: {
    title: (
      <>
        더 편한 뷰티 루트를
        <br />
        준비하고 있어요
      </>
    ),
    paragraphs: [
      <>
        현재는 AI가 나에게 맞는
        <br />
        병원 케어와 뷰티 제품을 추천드려요.
      </>,
      <>
        추후 제휴 서비스 연동을 통해
        <br />
        추천부터{" "}
        <strong>
          예약·구매까지 한 번에
        </strong>
        <br />
        이어질 수 있도록 확장할 예정이에요.
      </>,
    ],
  },

  memory: {
    title: (
      <>
        AI 기억 관리 기능을
        <br />
        준비하고 있어요
      </>
    ),
    paragraphs: [
      <>
        현재는 AI가 기억한 나의 정보를
        <br />
        확인할 수 있어요.
      </>,
      <>
        추후 업데이트를 통해
        <br />
        <strong>
          AI가 기억한 정보를 한 번에 초기화
        </strong>
        하고
        <br />
        새롭게 학습할 수 있도록 확장할
        예정이에요.
      </>,
    ],
  },

  security: {
    title: (
      <>
        개인정보 및 보안 기능을
        <br />
        준비하고 있어요
      </>
    ),
    paragraphs: [
      <>
        현재 회원님의 정보는
        <br />
        안전하게 관리되고 있어요.
      </>,
      <>
        추후 업데이트를 통해
        <br />
        비밀번호 변경과{" "}
        <strong>개인정보 관리 등</strong>
        <br />
        계정 보안 기능을 직접 설정할 수 있도록
        <br />
        확장할 예정이에요.
      </>,
    ],
  },

  logout: {
    title: (
      <>
        로그아웃 기능을
        <br />
        준비하고 있어요
      </>
    ),
    paragraphs: [
      <>
        현재는 로그인 상태가 유지되어
        <br />
        Not Today를 계속 이용할 수 있어요.
      </>,
      <>
        확인 버튼을 누르면
        <br />
        현재 계정에서{" "}
        <strong>로그아웃</strong>하고
        <br />
        시작 화면으로 이동해요.
      </>,
    ],
  },
};

function calculateTogetherDays(createdAt) {
  if (!createdAt) {
    return 1;
  }

  const createdDate = new Date(createdAt);

  if (Number.isNaN(createdDate.getTime())) {
    return 1;
  }

  const milliseconds =
    Date.now() - createdDate.getTime();

  return Math.max(
    1,
    Math.floor(milliseconds / 86400000) + 1
  );
}

function BottomNavigation({ navigate }) {
  return (
    <nav
      className="my-bottom-navigation"
      aria-label="하단 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const active = item.path === "/my";

        return (
          <button
            key={item.label}
            className={
              active
                ? "my-nav-item active"
                : "my-nav-item"
            }
            type="button"
            aria-current={
              active ? "page" : undefined
            }
            onClick={() => navigate(item.path)}
          >
            <img
              src={item.icon}
              alt=""
              aria-hidden="true"
            />

            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function BottomModal({
  type,
  onClose,
  onLogout,
}) {
  const content = MODAL_CONTENT[type];

  if (!content) {
    return null;
  }

  function handleConfirm() {
    if (type === "logout") {
      onLogout();
      return;
    }

    onClose();
  }

  return (
    <div
      className="my-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <section
        className="my-bottom-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-modal-title"
      >
        <div
          className="my-modal-handle"
          aria-hidden="true"
        />

        <h2 id="my-modal-title">
          {content.title}
        </h2>

        <div className="my-modal-divider" />

        {content.paragraphs.map(
          (paragraph, index) => (
            <p key={index}>{paragraph}</p>
          )
        )}

        <button
          className="my-modal-confirm"
          type="button"
          onClick={handleConfirm}
        >
          확인
        </button>

        <small>
          더 나은 경험을 위해 계속 발전할게요!
        </small>
      </section>
    </div>
  );
}

function MyPage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
  nickname:
    localStorage.getItem("nickname") || "회원",
  subscriptionPlan:
    localStorage.getItem("subscriptionPlan") ||
    "FREE",
  createdAt:
    localStorage.getItem("accountCreatedAt") ||
    null,
  aiProfileComment: "",
});

  const [loading, setLoading] = useState(true);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [modalType, setModalType] =
    useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      const accessToken =
        localStorage.getItem("accessToken");

      if (!accessToken) {
        navigate("/login", {
          replace: true,
        });
        return;
      }

      setLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/v1/profile/summary`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "ngrok-skip-browser-warning": "1",
            },
            signal: controller.signal,
          }
        );

        let data = null;

        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (response.status === 401) {
        localStorage.removeItem("accessToken");

        navigate("/login", {
            replace: true,
        });

        return;
        }

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "사용자 정보를 불러오지 못했습니다."
          );
        }

        setProfile((current) => ({
  nickname:
    data?.nickname ||
    localStorage.getItem("nickname") ||
    current.nickname,
  subscriptionPlan:
    data?.subscriptionPlan ||
    localStorage.getItem("subscriptionPlan") ||
    current.subscriptionPlan,
  createdAt:
    data?.createdAt ||
    localStorage.getItem("accountCreatedAt") ||
    current.createdAt,
  aiProfileComment:
    data?.aiProfileComment || "",
}));
      } catch (requestError) {
        if (
          requestError.name === "AbortError"
        ) {
          return;
        }

        console.error(
          "사용자 정보를 불러오지 못했습니다.",
          requestError
        );

        setErrorMessage(
          requestError.message ||
            "사용자 정보를 불러오지 못했습니다."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      controller.abort();
    };
  }, [navigate]);

  const togetherDays = calculateTogetherDays(
    profile.createdAt
  );

  const isPremium =
    profile.subscriptionPlan === "PREMIUM";

  async function logout() {
    const accessToken = localStorage.getItem("accessToken");

    if (accessToken) {
      try {
        await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
      } catch {
        // 서버 연결이 끊겨도 기기에서는 로그아웃을 완료합니다.
      }
    }

    localStorage.removeItem("accessToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("nickname");
    localStorage.removeItem("subscriptionPlan");
    localStorage.removeItem("accountCreatedAt");
    localStorage.removeItem("dailyDiagnosisResult");
    localStorage.removeItem("lastBasicDiagnosisDate");
    localStorage.removeItem("onboardingAnswers");

    navigate("/", {
      replace: true,
    });
  }

const rememberedItems = profile.aiProfileComment
  ? [profile.aiProfileComment]
  : ["진단 기록이 쌓이면 AI가 나에게 맞는 관리 경향을 알려드려요."];

  return (
    <main className="my-page">
      <section className="my-container">
        <div className="my-scroll-area">
          <h1 className="my-brand">
            Not Today
          </h1>

          {errorMessage && (
            <p
              className="my-error"
              role="alert"
            >
              {errorMessage}
            </p>
          )}

          <button
            className="my-profile-card"
            type="button"
            onClick={() =>
              setModalType("security")
            }
          >
            <img
              className="my-profile-character"
              src={profileCharacter}
              alt="프로필 캐릭터"
            />

            <div>
              <strong>
                {loading
                  ? "불러오는 중..."
                  : `${profile.nickname}님`}
              </strong>

              <span>
                Not Today와 함께한 지{" "}
                {togetherDays}일 되었어요.
              </span>
            </div>

            <img
              className="my-arrow-icon"
              src={arrowIcon}
              alt=""
              aria-hidden="true"
            />
          </button>

          <button
            className="my-premium-card"
            type="button"
            onClick={() =>
              setModalType("premium")
            }
          >
            <span className="my-premium-icon">
              <img
                src={crownIcon}
                alt=""
                aria-hidden="true"
              />
            </span>

            <div>
              <strong>
                {isPremium
                  ? "Not Today 프리미엄 이용 중"
                  : "Not Today 프리미엄"}
              </strong>

              <span>
                더 깊이 있는 분석과 맞춤
                인사이트를 확인해보세요
              </span>
            </div>

            <img
              className="my-arrow-icon"
              src={arrowIcon}
              alt=""
              aria-hidden="true"
            />
          </button>

          <section className="my-memory-card">
            <header>
              <h2>AI가 기억한 나</h2>

              <button
                type="button"
                onClick={() =>
                  setModalType("memory")
                }
              >
                수정하기
              </button>
            </header>

            <div className="my-memory-list">
              {rememberedItems.map((item) => (
                <article key={item}>
                  <img
                    className="my-memory-icon"
                    src={memoryIcon}
                    alt=""
                    aria-hidden="true"
                  />

                  <p>{item}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="my-settings-card">
            <h2>연동 및 설정</h2>

            <button
              type="button"
              onClick={() =>
                setModalType("reservation")
              }
            >
              <img
                className="my-setting-icon"
                src={reservationIcon}
                alt=""
                aria-hidden="true"
              />

              <strong>예약 관리 설정</strong>

              <img
                className="my-arrow-icon"
                src={arrowIcon}
                alt=""
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                setModalType("memory")
              }
            >
              <img
                className="my-setting-icon"
                src={resetIcon}
                alt=""
                aria-hidden="true"
              />

              <strong>AI 기억 초기화</strong>

              <img
                className="my-arrow-icon"
                src={arrowIcon}
                alt=""
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                setModalType("security")
              }
            >
              <img
                className="my-setting-icon"
                src={securityIcon}
                alt=""
                aria-hidden="true"
              />

              <strong>개인정보 및 보안</strong>

              <img
                className="my-arrow-icon"
                src={arrowIcon}
                alt=""
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                setModalType("logout")
              }
            >
              <img
                className="my-setting-icon"
                src={logoutIcon}
                alt=""
                aria-hidden="true"
              />

              <strong>로그아웃</strong>

              <img
                className="my-arrow-icon"
                src={arrowIcon}
                alt=""
                aria-hidden="true"
              />
            </button>
          </section>
        </div>

        <BottomNavigation navigate={navigate} />

        {modalType && (
          <BottomModal
            type={modalType}
            onClose={() =>
              setModalType(null)
            }
            onLogout={logout}
          />
        )}
      </section>
    </main>
  );
}

export default MyPage;
