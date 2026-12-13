import { useCharacter } from "../hooks/useCharacter";
import { useUserProfile } from "../../../contexts/UserProfileContext";
import { formatClock } from "../../../utils/formatDuration";
import type { LearningSession } from "../hooks/useLearningSession";
import type { LearningMode } from "../../../types/learning";

type LearningHeaderProps = {
  session: LearningSession;
};

const MODES: Array<{ mode: LearningMode; label: string }> = [
  { mode: "video", label: "영상 통화" },
  { mode: "material", label: "자료 집중" },
];

// 학습 화면 상단 헤더 (A·B 공통)
// 배치 차이: 집중 트래킹 표시가 A는 오른쪽 그룹, B는 자료 이름 옆
function LearningHeader({ session }: LearningHeaderProps) {
  const character = useCharacter();
  const { profile } = useUserProfile();
  const { mode, timer, camera, material, switchMode } = session;

  const trackingBadge = (
    <span className="shrink-0 whitespace-nowrap rounded-full bg-[#0AE1DA] px-[10px] py-[2px] text-[14px]">
      {camera.enabled ? "집중 트래킹 ON" : "집중 트래킹 OFF"}
    </span>
  );

  const modeAndProfile = (
    <>
      {/* 화면 모드 */}
      <div className="flex shrink-0 overflow-hidden rounded-full bg-[#F4F6FF]">
        {MODES.map((item) => {
          const active = item.mode === mode;
          // 자료가 없으면 자료 집중 화면으로 갈 수 없다
          const unavailable = item.mode === "material" && !active && !material.id;
          return (
            <button
              key={item.mode}
              type="button"
              aria-pressed={active}
              disabled={unavailable}
              title={unavailable ? "학습 자료를 선택하면 쓸 수 있어요" : undefined}
              onClick={() => switchMode(item.mode)}
              className={`rounded-full px-4 py-2 text-[14px] disabled:cursor-not-allowed disabled:opacity-50 ${
                active ? "bg-[#2B52FF] text-white" : "text-[#797980]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 프로필 (공부 중 잘못 눌러 화면을 벗어나지 않도록 마이페이지 링크는 두지 않는다) */}
      <div className="flex shrink-0 items-center gap-2 text-small font-normal text-neutral-10">
        <img src="/assets/learning/account-circle.svg" alt="" className="h-5 w-5" />
        <span className="whitespace-nowrap">{profile.nickname}님</span>
      </div>
    </>
  );

  return (
    <header className="relative z-30 flex min-h-[85px] flex-wrap items-center gap-4 bg-[#F8F9FA] px-4 py-3 shadow-[0_0_10px_#2B52FF] lg:h-[85px] lg:flex-nowrap lg:px-[30px] lg:py-0">
      {/* 왼쪽: 로고 + 학습 자료 */}
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex shrink-0 items-center gap-2">
          <img src={character.head.src} alt="" className={character.head.className} />
          <img src="/assets/learning/jjakgong-logo.png" alt="짝공" className="h-[29px] w-[54px]" />
        </div>

        <div className="whitespace-nowrap rounded-full bg-[#2B52FF] px-[15px] py-[3px] text-sm text-white lg:text-[18px]">
          자료 : {material.name}
        </div>
        {mode === "material" && trackingBadge}
      </div>

      {/* 학습 시간: 헤더 전체의 정중앙 */}
      <div className="w-full text-center lg:absolute lg:left-1/2 lg:top-1/2 lg:w-auto lg:-translate-x-1/2 lg:-translate-y-1/2">
        <p className="whitespace-nowrap text-[20px] font-bold lg:text-[24px]">
          {formatClock(timer.elapsedSec)}
          {timer.targetSec !== null && (
            <span className="ml-1 text-[15px] font-normal text-[#797980] lg:text-[18px]">
              / {formatClock(timer.targetSec)}
            </span>
          )}
        </p>
      </div>

      {/* 오른쪽: (집중 트래킹) + 모드 버튼 + 프로필 */}
      {mode === "video" ? (
        <div className="relative flex w-full min-w-0 items-center justify-between gap-3 lg:ml-auto lg:flex-1">
          {trackingBadge}
          <div className="ml-auto flex shrink-0 items-center gap-3 lg:gap-5">{modeAndProfile}</div>
        </div>
      ) : (
        <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-3 lg:flex-nowrap lg:gap-5">
          {modeAndProfile}
        </div>
      )}
    </header>
  );
}

export default LearningHeader;
