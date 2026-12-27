import { useCallback, useState } from "react";
import { useCharacterReaction } from "./useCharacterReaction";
import { useSelectedMaterial } from "./useSelectedMaterial";
import { useStudyTimer } from "./useStudyTimer";
import { useQuiz } from "./useQuiz";
import { useAiChat } from "./useAiChat";
import { learningMockData as mock } from "../data/learningMockData";
import { formatQuizResult, loadQuizResult } from "../data/quizResult";
import { formatDurationKo } from "../../../utils/formatDuration";
import type { LearningSummary } from "../components/EndLearningModal";
import type { LearningMode } from "../../../types/learning";

const MODE_PATH: Record<LearningMode, string> = { video: "/studyA", material: "/studyB" };

/** 주소(/studyA, /studyB)로 처음 보여줄 화면 모드를 정한다 */
export const modeFromPath = (pathname: string): LearningMode => (pathname === "/studyB" ? "material" : "video");

/**
 * 학습 화면 A(영상 통화형)·B(자료 집중형)가 함께 쓰는 학습 상태.
 * 두 화면은 배치만 다르고, 타이머·카메라·캐릭터 반응·자료·AI 문답·종료 흐름은 같다.
 * LearningPage 가 한 번만 만들고, 모드를 바꿔도 그대로 이어진다.
 */
export function useLearningSession(initialMode: LearningMode) {
  const [mode, setMode] = useState<LearningMode>(initialMode);

  // 학습 타이머. 설정 시간이 되면 캐릭터가 휴식을 권유한다 (타이머는 멈추지 않음)
  const timer = useStudyTimer({
    onTargetReached: (minutes) => notifyReaction("break", `${minutes}분 집중했어! 잠깐 쉬었다 할까?`),
  });

  // 집중 트래킹(카메라). 초기값은 학습 시작 팝업에서 고른 값
  const [cameraEnabled, setCameraEnabled] = useState(timer.webcamTracking);
  const toggleCamera = () => setCameraEnabled((prev) => !prev);

  // 캐릭터 반응. 카메라가 꺼져 있거나 휴식 중에는 받지 않는다
  const {
    reaction,
    dismiss: dismissReaction,
    respond: respondReaction,
    notify: notifyReaction,
  } = useCharacterReaction(cameraEnabled && !timer.paused);

  // 학습 시작 팝업에서 고른 자료 (?material=ID)
  // 자료 집중형은 업로드한 파일이 없으면 목업 자료를 보여주므로 이름도 목업 이름
  const { materialId, file: materialFile, loading: materialLoading } = useSelectedMaterial();
  const materialName =
    materialId || mode === "material" ? materialFile?.name ?? mock.materialName : "자료 없이 학습";

  // AI 문제 풀이 · AI 문답 기록 (패널이 다시 그려져도 사라지지 않도록 여기서 들고 있다)
  const quiz = useQuiz(materialId);
  const chat = useAiChat(materialId);

  // 학습 종료 팝업
  const [showEndModal, setShowEndModal] = useState(false);
  const endSummary: LearningSummary = {
    ...mock.endSummary,
    sessionTime: formatDurationKo(timer.elapsedSec),
    // 팝업이 열릴 때 지금까지 채점된 문제를 센다
    quizResult: showEndModal ? formatQuizResult(loadQuizResult()) : "",
  };
  // TODO: 학습 기록 저장 API 호출
  const endLearning = () => {
    timer.finish();
    window.location.href = "/home";
  };

  // 화면 모드 전환: 페이지를 새로 불러오지 않고 배치만 바꾼다 (카메라 · 대화 · 풀이 기록 유지)
  // 주소도 /studyA ↔ /studyB 로 바꿔서 새로고침하면 같은 모드로 열린다.
  // replaceState 라서 뒤로 가기는 모드 사이가 아니라 이전 페이지(홈 등)로 간다.
  const switchMode = useCallback(
    (next: LearningMode) => {
      if (next === mode) return;
      if (next === "material" && !materialId) return; // 자료가 없으면 자료 집중형으로 갈 수 없다
      const { search, hash } = window.location; // ?material=, ?character= 등은 그대로
      window.history.replaceState(window.history.state, "", `${MODE_PATH[next]}${search}${hash}`);
      setMode(next);
      window.scrollTo(0, 0);
    },
    [mode, materialId]
  );

  return {
    mode,
    timer,
    camera: { enabled: cameraEnabled, toggle: toggleCamera },
    reaction: { current: reaction, dismiss: dismissReaction, respond: respondReaction },
    material: { id: materialId, file: materialFile, loading: materialLoading, name: materialName },
    quiz,
    chat,
    endModal: {
      open: showEndModal,
      show: () => setShowEndModal(true),
      hide: () => setShowEndModal(false),
      summary: endSummary,
      end: endLearning,
    },
    switchMode,
  };
}

export type LearningSession = ReturnType<typeof useLearningSession>;

// "자료 선택하기": 학습 시작 팝업에서 자료를 다시 고른다
export const goToMaterialSelect = () => window.location.assign("/start");
