import { useState } from "react";
import { useCharacterReaction } from "./useCharacterReaction";
import { useSelectedMaterial } from "./useSelectedMaterial";
import { useStudyTimer } from "./useStudyTimer";
import { learningMockData as mock } from "../data/learningMockData";
import { formatQuizResult, loadQuizResult } from "../data/quizResult";
import { getLearningPath } from "../components/StartLearningModal";
import { formatDurationKo } from "../../../utils/formatDuration";
import type { LearningSummary } from "../components/EndLearningModal";
import type { LearningMode } from "../../../types/learning";

/**
 * 학습 화면 A(영상 통화형)·B(자료 집중형)가 함께 쓰는 학습 상태.
 * 두 화면은 배치만 다르고, 타이머·카메라·캐릭터 반응·자료·종료 흐름은 같다.
 */
export function useLearningSession(mode: LearningMode) {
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

  // 화면 모드 전환 (자료는 그대로, 타이머는 sessionStorage로 이어짐)
  const switchMode = (next: LearningMode) => {
    if (next === mode) return;
    window.location.href = getLearningPath({ mode: next, materialId });
  };

  return {
    mode,
    timer,
    camera: { enabled: cameraEnabled, toggle: toggleCamera },
    reaction: { current: reaction, dismiss: dismissReaction, respond: respondReaction },
    material: { id: materialId, file: materialFile, loading: materialLoading, name: materialName },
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
