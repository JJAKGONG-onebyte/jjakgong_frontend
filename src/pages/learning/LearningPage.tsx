import LearningPageA from "./LearningPageA";
import LearningPageB from "./LearningPageB";
import { modeFromPath, useLearningSession } from "./hooks/useLearningSession";

/**
 * 학습 화면 (/studyA, /studyB).
 * 학습 상태를 여기서 한 번만 만들고, 모드에 따라 A(영상 통화형) / B(자료 집중형) 배치를 그린다.
 * 모드를 바꿔도 페이지를 새로 불러오지 않아서 카메라 · AI 문답 대화 · 문제 풀이 기록이 그대로 이어진다.
 */
function LearningPage() {
  const session = useLearningSession(modeFromPath(window.location.pathname));

  return session.mode === "video" ? <LearningPageA session={session} /> : <LearningPageB session={session} />;
}

export default LearningPage;
