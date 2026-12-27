import WebcamView from "./components/WebcamView";
import CharacterReactionCard from "./components/CharacterReactionCard";
import AiChatPanel from "./components/AiChatPanel";
import PdfViewer from "./components/PdfViewer";
import LearningHeader from "./components/LearningHeader";
import LearningControls from "./components/LearningControls";
import LearningSessionModals from "./components/LearningSessionModals";
import { goToMaterialSelect } from "./hooks/useLearningSession";
import type { LearningSession } from "./hooks/useLearningSession";
import { useCharacter } from "./hooks/useCharacter";
import { learningMockData as mock } from "./data/learningMockData";

// 학습 화면 B 배치: 자료 집중형 (학습 자료 크게 + 오른쪽에 캐릭터 · 웹캠 · AI 문답). 상태는 LearningPage 가 넘겨준다
function LearningPageB({ session }: { session: LearningSession }) {
  const { camera, reaction, material } = session;
  const character = useCharacter();

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F4F6FF] text-[#0D0D0D]">
      <LearningHeader session={session} />

      {/* 메인 영역 */}
      {/* lg 이상: 화면 높이에 고정 (오른쪽 패널 내용이 늘어나도 PDF 칸이 커지지 않고 패널 안에서 스크롤) */}
      <main className="grid grid-cols-1 gap-4 px-4 py-4 lg:h-[calc(100vh-173px)] lg:min-h-[632px] lg:grid-cols-[minmax(0,3.35fr)_minmax(260px,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-4 lg:px-[1.5%] lg:py-4">
        {/* PDF 학습 자료 영역 (업로드한 파일이 없으면 목업 자료) */}
        <PdfViewer fileName={material.name} file={material.file} loading={material.loading} />

        {/* 오른쪽 사이드 영역 */}
        <aside className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:relative lg:flex lg:min-h-0 lg:flex-col">
          {/* 캐릭터 */}
          <section className="relative h-[150px] overflow-hidden rounded-[12px] border-[4px] border-[#DCE4FF] bg-gradient-to-b from-[#2B52FF] to-[#FFC3EA] shadow-[0_0_8px_#2B52FF60] lg:h-[120px] lg:shrink-0">
            <img src={character.scene} alt={`${character.name} 캐릭터`} className="h-full w-full object-cover" />

            <span className="absolute left-2 top-2 rounded-full bg-[#2B52FF] px-2 py-1 text-[10px] text-white">
              {mock.characterName}
            </span>
          </section>

          {/* 사용자 웹캠 */}
          <section className="relative h-[150px] overflow-hidden rounded-[12px] border-[4px] border-[#DCE4FF] bg-white shadow-[0_0_8px_#2B52FF60] lg:h-[120px] lg:shrink-0">
            <div className="absolute left-2 top-2 z-10 rounded-full bg-[#F4F6FF] px-2 py-1 text-[10px]">나</div>

            <WebcamView enabled={camera.enabled} className="h-full w-full" />
          </section>

          {/* AI 문답 패널 (질문/답변 + AI 문제 풀이) */}
          <AiChatPanel
            materialId={material.id}
            quiz={session.quiz}
            chat={session.chat}
            onSelectMaterial={goToMaterialSelect}
            size="sm"
            className="relative h-[390px] min-w-0 overflow-hidden rounded-[12px] border-[2px] border-[#DCE4FF] bg-gradient-to-b from-white to-[#EAEEFF] shadow-[0_0_8px_#2B52FF60] sm:col-span-2 lg:h-auto lg:min-h-[280px] lg:flex-1"
          />

          {/* 캐릭터 반응 알림
              - lg 미만: 화면 하단 중앙에 고정(토스트)
              - lg 이상: 오른쪽 열 맨 위, 캐릭터·웹캠 카드 위에 겹쳐서 표시 (PDF를 가리지 않도록) */}
          <CharacterReactionCard
            key={reaction.current?.id}
            reaction={reaction.current}
            onDismiss={reaction.dismiss}
            onFeedback={reaction.respond}
            className="
              fixed bottom-4 left-1/2 z-40
              w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2
              motion-safe:animate-toast-in
              lg:absolute lg:bottom-auto lg:top-0
              lg:z-20 lg:w-full lg:max-w-none
            "
          />
        </aside>
      </main>

      <LearningControls session={session} />

      <LearningSessionModals session={session} />
    </div>
  );
}

export default LearningPageB;
