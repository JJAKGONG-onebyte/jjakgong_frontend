import type { ReactNode } from "react";
import type { LearningSession } from "../hooks/useLearningSession";

type LearningControlsProps = {
  session: LearningSession;
  /** "학습 자료 보기" 버튼 (영상 통화형에만 있음). 없으면 버튼을 그리지 않는다 */
  onShowMaterial?: () => void;
};

const baseButton = "h-[50px] w-full rounded-full text-[16px] sm:w-[199px] lg:h-[60px] lg:text-[18px]";
const outlineButton = `${baseButton} border border-[#797980] bg-[#F8F9FA] disabled:cursor-not-allowed disabled:opacity-50`;

function ControlButton({
  children,
  className = outlineButton,
  ...props
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button type="button" className={className} {...props}>
      {children}
    </button>
  );
}

// 학습 화면 하단 버튼 (A·B 공통)
function LearningControls({ session, onShowMaterial }: LearningControlsProps) {
  const { camera, material, timer, endModal } = session;

  return (
    <footer className="flex flex-wrap items-center justify-center gap-3 bg-[#F4F6FF] px-4 py-4 lg:h-[88px] lg:flex-nowrap lg:gap-[18px] lg:py-0">
      <ControlButton onClick={camera.toggle}>카메라(집중 트래킹) {camera.enabled ? "ON" : "OFF"}</ControlButton>

      {onShowMaterial && (
        // 자료가 없으면 볼 수 없다 (헤더의 "자료 집중"과 같은 규칙)
        <ControlButton
          onClick={onShowMaterial}
          disabled={!material.id}
          title={material.id ? undefined : "학습 자료를 선택하면 쓸 수 있어요"}
        >
          학습 자료 보기
        </ControlButton>
      )}

      <ControlButton onClick={timer.pause}>휴식하기</ControlButton>

      <ControlButton onClick={endModal.show} className={`${baseButton} bg-[#F5383B] font-bold text-white`}>
        학습 종료하기
      </ControlButton>
    </footer>
  );
}

export default LearningControls;
