import { useState } from "react";
import WebcamView from "./components/WebcamView";
import MaterialViewerModal from "./components/MaterialViewerModal";
import CharacterReactionCard from "./components/CharacterReactionCard";
import AiChatPanel from "./components/AiChatPanel";
import LearningHeader from "./components/LearningHeader";
import LearningControls from "./components/LearningControls";
import LearningSessionModals from "./components/LearningSessionModals";
import { goToMaterialSelect } from "./hooks/useLearningSession";
import type { LearningSession } from "./hooks/useLearningSession";
import { useCharacter } from "./hooks/useCharacter";
import { learningMockData as mock } from "./data/learningMockData";

// 학습 화면 A 배치: 영상 통화형 (캐릭터 · 내 웹캠 · AI 문답). 상태는 LearningPage 가 넘겨준다
function LearningPageA({ session }: { session: LearningSession }) {
  const { camera, reaction, material } = session;
  const character = useCharacter();
  const [showMaterial, setShowMaterial] = useState(false);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F4F6FF] text-[#0D0D0D]">
      <LearningHeader session={session} />

      {/* 메인 영역 */}
      <main
        className="
          relative grid grid-cols-1 gap-5 px-4 py-5
          min-[1280px]:h-[calc(100vh-173px)]
          min-[1280px]:min-h-[700px]
          min-[1280px]:grid-cols-[minmax(220px,1.27fr)_minmax(400px,2.1fr)_minmax(260px,1fr)]
          min-[1280px]:items-center
          min-[1280px]:gap-4
          min-[1280px]:px-[3.65%]
          min-[1280px]:py-4
        "
      >
        {/* 캐릭터 영역 */}
        <section
          className="
            relative order-2 mx-auto
            h-[420px] w-full max-w-[520px]
            overflow-hidden rounded-[15px]
            bg-gradient-to-b from-[#2B52FF] to-[#FFC3EA]
            p-[10px] shadow-[0_0_10px_#2B52FF80]
            min-[1280px]:order-1
            min-[1280px]:h-[73%]
            min-[1280px]:min-h-[500px]
            min-[1280px]:max-w-none
          "
        >
          <img
            src={character.scene}
            alt={`${character.name} 캐릭터`}
            className="h-full w-full rounded-[10px] object-cover"
          />

          <span className="absolute left-[46px] top-[38px] rounded-full bg-[#2B52FF] px-[10px] py-[2px] text-[14px] text-white">
            {mock.characterName}
          </span>
        </section>

        {/* 사용자 웹캠 */}
        <section
          className="
            relative order-1 mx-auto
            h-[65vh] min-h-[350px] max-h-[750px] w-full
            overflow-hidden rounded-[15px]
            bg-[#F4F6FF] shadow-[0_0_10px_#2B52FF80]
            min-[1280px]:order-2
            min-[1280px]:h-[92%]
            min-[1280px]:min-h-0
            min-[1280px]:max-h-none
          "
        >
          <div className="absolute left-9 top-7 z-10 rounded-full bg-[#F4F6FF] px-[10px] py-[2px] text-[14px]">
            나
          </div>

          <div className="h-full w-full p-2">
            <WebcamView enabled={camera.enabled} className="h-full w-full" />
          </div>
        </section>

        {/* AI 문답 패널 (질문/답변 + AI 문제 풀이) */}
        <AiChatPanel
          materialId={material.id}
          quiz={session.quiz}
          chat={session.chat}
          onSelectMaterial={goToMaterialSelect}
          size="md"
          className="
            relative order-3 mx-auto
            h-[600px] w-full max-w-[520px]
            overflow-hidden rounded-[15px]
            bg-gradient-to-b from-white to-[#EAEEFF]
            shadow-[0_0_10px_#2B52FF80]
            min-[1280px]:h-[86%]
            min-[1280px]:min-h-0
            min-[1280px]:max-w-none
          "
        />

        {/* 캐릭터 반응 알림
            - 1280px 미만: 스크롤 위치와 상관없이 보이도록 화면 하단 중앙에 고정(토스트)
            - 1280px 이상: 왼쪽 아래, 가로는 캐릭터 카드(첫 번째 열) 중앙
              첫 번째 열 중앙 = 좌우 여백 3.65% + 열 영역 × (1.27 / 4.37 / 2) */}
        <CharacterReactionCard
          key={reaction.current?.id}
          reaction={reaction.current}
          onDismiss={reaction.dismiss}
          onFeedback={reaction.respond}
          className="
            fixed bottom-4 left-1/2 z-40
            w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2
            motion-safe:animate-toast-in
            min-[1280px]:absolute
            min-[1280px]:bottom-3
            min-[1280px]:left-[calc(3.65%_+_(100%_-_7.3%_-_32px)_*_0.1453)]
            min-[1280px]:z-20
          "
        />
      </main>

      <LearningControls session={session} onShowMaterial={() => setShowMaterial(true)} />

      {/* 학습 자료 팝업 (영상 통화형에서 화면을 바꾸지 않고 자료 보기) */}
      <MaterialViewerModal
        open={showMaterial}
        onClose={() => setShowMaterial(false)}
        fileName={material.name}
        file={material.file}
        loading={material.loading}
      />

      <LearningSessionModals session={session} />
    </div>
  );
}

export default LearningPageA;
