import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import QuizItemView, { PANEL_SIZE, PanelSize, buttonStyles } from "./QuizItemView";
import type { QuizItem, QuizState } from "../hooks/useQuiz";
import type { ChatMessage, AiChatState } from "../hooks/useAiChat";
import { useCharacter } from "../hooks/useCharacter";
import { learningMockData as mock } from "../data/learningMockData";

// 크기별 패널 레이아웃 (글자/버튼 크기는 QuizItemView 의 PANEL_SIZE 와 공유)
const LAYOUT = {
  md: {
    padding: "px-5 pb-7 pt-5 lg:px-9 lg:pt-7",
    title: "h-10 px-6 text-[14px] lg:text-[18px]",
    section: "gap-5",
    bubble: "rounded-[5px] px-[15px] py-[7px] text-[14px] leading-[21px]",
    input: "h-[44px] rounded-[10px] px-[15px] text-[14px]",
    send: "w-[65px] text-[14px]",
  },
  sm: {
    padding: "p-3",
    title: "h-8 px-4 text-[11px]",
    section: "gap-3",
    bubble: "rounded-[5px] px-3 py-2 text-[10px] leading-[1.6]",
    input: "h-[34px] rounded-[8px] px-2 text-[10px]",
    send: "px-3 text-[10px]",
  },
};

type TimelineEntry =
  | { key: string; at: number; kind: "greeting"; lines: string[] }
  | { key: string; at: number; kind: "chat"; message: ChatMessage }
  | { key: string; at: number; kind: "quiz"; item: QuizItem };

// 줄바꿈(\n)을 <br />로
const MultiLine = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map((line, index) => (
      <React.Fragment key={index}>
        {line}
        {index !== lines.length - 1 && <br />}
      </React.Fragment>
    ))}
  </>
);

const formatCooldown = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

type AiChatPanelProps = {
  materialId: string | null; // 없으면 문제를 만들 수 없다
  // 문제 풀이 · 대화 기록은 학습 화면(LearningPage)이 들고 있다 (모드를 바꿔도 이어지도록)
  quiz: QuizState;
  chat: AiChatState;
  onSelectMaterial: () => void; // "자료 선택하기" / "다른 자료 선택하기"
  size?: PanelSize;
  className?: string; // 패널 바깥 크기/모양 (화면마다 다름)
};

// 학습 화면 오른쪽 AI 문답 패널: 질문/답변과 AI 문제 풀이를 한 흐름으로 보여준다
function AiChatPanel({ materialId, quiz, chat, onSelectMaterial, size = "md", className = "" }: AiChatPanelProps) {
  const layout = LAYOUT[size];
  const s = PANEL_SIZE[size];
  const character = useCharacter();
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const firstRenderRef = useRef(true);

  // 대화와 문제 풀이 기록을 시간 순서대로 합친다
  const timeline = useMemo<TimelineEntry[]>(() => {
    const entries: TimelineEntry[] = [
      {
        key: "greeting",
        at: 0,
        kind: "greeting",
        lines: materialId
          ? ["궁금한 게 있으면 편하게 물어보세요.", "선택한 자료를 기준으로 설명해 드릴게요."]
          : ["궁금한 게 있으면 편하게 물어보세요."],
      },
      ...chat.messages.map((message): TimelineEntry => ({ key: message.id, at: message.at, kind: "chat", message })),
      ...quiz.items.map((item): TimelineEntry => ({ key: item.id, at: item.at, kind: "quiz", item })),
    ];
    return entries.sort((a, b) => a.at - b.at);
  }, [materialId, chat.messages, quiz.items]);

  // 모드 전환으로 패널이 다시 그려질 때: 이전 대화가 있으면 화면은 그대로 두고 목록 안에서만 맨 아래로
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, []);

  useEffect(() => {
    // 처음 그릴 때는 건너뛰고, 새 질문/답변/문제가 생겼을 때만 부드럽게 맨 아래로
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chat.messages, quiz.items]);

  // 답변을 기다리는 동안에는 보내지 않는다 (입력한 글은 그대로 남김)
  const handleSend = () => {
    if (chat.send(chatInput)) setChatInput("");
  };

  // 상단 "문제 만들기"는 시작 전, 자료 미선택, 재생성 대기일 때만 보인다.
  // 풀이가 시작되면 흐름 안의 "다음 문제 풀기" / "다시 시도하기" 로 이어진다.
  const showLauncher = !quiz.hasMaterial || quiz.cooldownSec > 0 || quiz.items.length === 0;
  const lastQuizId = quiz.items[quiz.items.length - 1]?.id;

  return (
    <section className={`flex flex-col ${layout.padding} ${className}`}>
      <h2 className={`flex w-fit shrink-0 items-center rounded-full bg-primary-10 font-bold text-white ${layout.title}`}>
        AI 문답
      </h2>

      {showLauncher && (
        <div className={`mt-4 flex shrink-0 flex-col ${s.gap}`}>
          <button
            type="button"
            disabled={!quiz.canGenerate}
            onClick={quiz.generate}
            className={`w-full rounded-full ${s.button} ${
              quiz.canGenerate ? "border border-primary-10 bg-primary-90 text-primary-10" : "bg-neutral-70 text-white"
            }`}
          >
            문제 만들기{quiz.cooldownSec > 0 && ` (${formatCooldown(quiz.cooldownSec)})`}
          </button>

          {!quiz.hasMaterial && (
            <>
              <p className={`text-primary-10 ${s.text}`}>학습 자료를 선택해야 문제를 만들 수 있어요.</p>
              <button type="button" onClick={onSelectMaterial} className={`${buttonStyles.outline} ${s.button}`}>
                자료 선택하기
              </button>
            </>
          )}

          {quiz.hasMaterial && quiz.cooldownSec > 0 && (
            <p className={`text-primary-10 ${s.text}`}>같은 자료는 잠시 후 문제를 다시 만들 수 있어요.</p>
          )}
        </div>
      )}

      {/* 대화 + 문제 풀이 기록 */}
      <div ref={listRef} className={`mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto p-[5px] ${layout.section}`}>
        {timeline.map((entry) => {
          switch (entry.kind) {
            case "greeting":
              return (
                <div key={entry.key} className={`max-w-[90%] shrink-0 self-start bg-neutral-90 ${layout.bubble}`}>
                  <MultiLine lines={entry.lines} />
                </div>
              );
            case "chat": {
              const { message } = entry;
              return (
                <React.Fragment key={entry.key}>
                  {/* 내 질문 */}
                  <div
                    className={`max-w-[85%] shrink-0 self-end whitespace-pre-wrap break-words bg-primary-10 text-white ${layout.bubble}`}
                  >
                    {message.question}
                  </div>

                  {/* AI 답변 */}
                  {message.status === "pending" && (
                    <div
                      role="status"
                      className={`max-w-[90%] shrink-0 self-start bg-neutral-90 text-neutral-60 ${layout.bubble}`}
                    >
                      {character.name}가 답변을 준비하고 있어요
                      <span className="animate-pulse">...</span>
                    </div>
                  )}
                  {message.status === "answered" && (
                    <div
                      className={`max-w-[90%] shrink-0 self-start whitespace-pre-wrap break-words bg-neutral-90 ${layout.bubble}`}
                    >
                      {message.answer}
                    </div>
                  )}
                  {message.status === "failed" && (
                    <div className={`flex max-w-[90%] shrink-0 flex-col self-start ${s.gap}`}>
                      <p role="alert" className={`bg-neutral-90 text-ter-80 ${layout.bubble}`}>
                        답변을 가져오지 못했어요. 잠시 후 다시 시도해 주세요.
                      </p>
                      <button
                        type="button"
                        disabled={chat.waiting}
                        onClick={() => chat.retry(message.id)}
                        className={`${buttonStyles.outline} w-fit px-5 disabled:opacity-50 ${s.button}`}
                      >
                        다시 시도하기
                      </button>
                    </div>
                  )}
                </React.Fragment>
              );
            }
            case "quiz":
              return (
                <QuizItemView
                  key={entry.key}
                  item={entry.item}
                  size={size}
                  isLast={entry.item.id === lastQuizId}
                  canGenerate={quiz.canGenerate}
                  onGenerate={quiz.generate}
                  onSubmit={quiz.submit}
                  onSelectMaterial={onSelectMaterial}
                />
              );
          }
          return null;
        })}
        <div ref={chatEndRef} />
      </div>

      {/* 질문 입력 */}
      <div className="mt-3 flex shrink-0 items-center gap-2">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => {
            // 한글 조합 중 Enter는 무시 (마지막 글자 중복 전송 방지)
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={chat.waiting ? "답변을 기다리는 중이에요." : mock.chatPlaceholder}
          aria-label="AI에게 질문하기"
          className={`min-w-0 flex-1 border border-neutral-80 bg-neutral-100 text-neutral-10 outline-none placeholder:text-neutral-60 focus:border-primary-10 ${layout.input}`}
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={!chatInput.trim() || chat.waiting}
          className={`self-stretch shrink-0 rounded-full bg-primary-10 font-bold text-white disabled:opacity-50 ${layout.send}`}
        >
          전송
        </button>
      </div>
    </section>
  );
}

export default AiChatPanel;
