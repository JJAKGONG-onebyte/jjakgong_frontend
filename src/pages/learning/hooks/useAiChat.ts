import { useCallback, useEffect, useRef, useState } from "react";
import { askQuestion } from "../../../services/chatService";

// AI 문답 패널의 질문 하나와 그 답변.
// at: 문제 풀이 기록과 시간 순서대로 섞어서 보여주기 위한 값
export type ChatMessage = {
  id: string;
  at: number;
  question: string;
} & (
  | { status: "pending" } // 답변 기다리는 중
  | { status: "answered"; answer: string }
  | { status: "failed" } // 다시 시도 가능
);

let messageSeq = 0;
const nextMessageId = () => `chat-${messageSeq++}`;

/**
 * AI 문답 (질문 → 답변).
 * - 답변을 기다리는 동안에는 새 질문을 보낼 수 없다 (waiting)
 * - 실패하면 같은 질문으로 다시 시도할 수 있다
 */
export function useAiChat(materialId: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const waiting = messages.some((message) => message.status === "pending");

  const request = useCallback(
    async (id: string, question: string) => {
      // 같은 질문 카드(id)의 상태만 바꾼다 (보낸 시각 at 은 그대로)
      const settle = (result: { status: "answered"; answer: string } | { status: "failed" }) =>
        setMessages((prev) =>
          prev.map((message): ChatMessage =>
            message.id === id ? { id, at: message.at, question: message.question, ...result } : message
          )
        );

      try {
        const { answer } = await askQuestion({ materialId, question });
        if (mountedRef.current) settle({ status: "answered", answer });
      } catch {
        if (mountedRef.current) settle({ status: "failed" });
      }
    },
    [materialId]
  );

  /** 질문 보내기. 답변을 기다리는 중이거나 빈 질문이면 false */
  const send = useCallback(
    (text: string): boolean => {
      const question = text.trim();
      if (!question || waiting) return false;
      const id = nextMessageId();
      setMessages((prev) => [...prev, { id, at: Date.now(), question, status: "pending" }]);
      request(id, question);
      return true;
    },
    [waiting, request]
  );

  /** 실패한 질문 다시 보내기 */
  const retry = useCallback(
    (id: string) => {
      if (waiting) return;
      const target = messages.find((message) => message.id === id);
      if (!target || target.status !== "failed") return;
      setMessages((prev) =>
        prev.map((message) => (message.id === id ? { ...message, status: "pending" } : message))
      );
      request(id, target.question);
    },
    [waiting, messages, request]
  );

  return { messages, waiting, send, retry };
}

export type AiChatState = ReturnType<typeof useAiChat>;
