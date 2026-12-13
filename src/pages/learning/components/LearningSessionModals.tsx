import BreakModal from "./BreakModal";
import EndLearningModal from "./EndLearningModal";
import type { LearningSession } from "../hooks/useLearningSession";

// 학습 화면 공통 팝업: 휴식, 학습 종료
function LearningSessionModals({ session }: { session: LearningSession }) {
  const { timer, endModal } = session;

  return (
    <>
      {/* 휴식 팝업: 떠 있는 동안 학습 타이머가 멈춘다 (새로고침해도 휴식 중이면 다시 뜬다) */}
      <BreakModal
        open={timer.paused}
        breakSec={timer.breakSec}
        remainingSec={timer.breakRemainingSec ?? 0}
        onResume={timer.resume}
      />

      {/* 학습 종료 팝업 */}
      <EndLearningModal
        open={endModal.open}
        summary={endModal.summary}
        onContinue={endModal.hide}
        onEnd={endModal.end}
      />
    </>
  );
}

export default LearningSessionModals;
