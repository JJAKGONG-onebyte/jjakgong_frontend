import { act, renderHook } from "@testing-library/react";
import { useAiChat } from "../useAiChat";
import { ChatError, askQuestion } from "../../../../services/chatService";

jest.mock("../../../../services/chatService", () => {
  const actual = jest.requireActual("../../../../services/chatService");
  return { ...actual, askQuestion: jest.fn() };
});

const mockAsk = askQuestion as jest.MockedFunction<typeof askQuestion>;

beforeEach(() => mockAsk.mockReset());

// 직접 끝낼 수 있는 답변 요청
function deferred() {
  let resolve: (answer: string) => void = () => {};
  let reject: () => void = () => {};
  mockAsk.mockReturnValueOnce(
    new Promise((res, rej) => {
      resolve = (answer) => res({ answer });
      reject = () => rej(new ChatError());
    })
  );
  return { resolve: (a: string) => resolve(a), reject: () => reject() };
}

test("질문하면 답변을 기다리다가 답변이 붙는다", async () => {
  const request = deferred();
  const { result } = renderHook(() => useAiChat("m1"));

  act(() => {
    result.current.send("  프로세스가 뭐야?  ");
  });
  expect(mockAsk).toHaveBeenCalledWith({ materialId: "m1", question: "프로세스가 뭐야?" });
  expect(result.current.messages[0]).toMatchObject({ question: "프로세스가 뭐야?", status: "pending" });
  expect(result.current.waiting).toBe(true);

  await act(async () => request.resolve("실행 중인 프로그램이에요."));
  expect(result.current.messages[0]).toMatchObject({ status: "answered", answer: "실행 중인 프로그램이에요." });
  expect(result.current.waiting).toBe(false);
});

test("답변을 기다리는 동안이나 빈 질문은 보내지 않는다", () => {
  deferred();
  const { result } = renderHook(() => useAiChat(null));

  let sent = true;
  act(() => {
    sent = result.current.send("   ");
  });
  expect(sent).toBe(false);

  act(() => {
    result.current.send("첫 질문");
  });
  act(() => {
    sent = result.current.send("두 번째 질문");
  });
  expect(sent).toBe(false);
  expect(mockAsk).toHaveBeenCalledTimes(1);
  expect(result.current.messages).toHaveLength(1);
});

test("실패하면 같은 질문으로 다시 시도할 수 있다", async () => {
  const first = deferred();
  const { result } = renderHook(() => useAiChat("m1"));

  act(() => {
    result.current.send("스레드가 뭐야?");
  });
  await act(async () => first.reject());
  expect(result.current.messages[0].status).toBe("failed");
  expect(result.current.waiting).toBe(false);

  const second = deferred();
  const id = result.current.messages[0].id;
  act(() => result.current.retry(id));
  expect(result.current.messages[0].status).toBe("pending");
  expect(mockAsk).toHaveBeenLastCalledWith({ materialId: "m1", question: "스레드가 뭐야?" });

  await act(async () => second.resolve("실행 흐름이에요."));
  expect(result.current.messages).toHaveLength(1);
  expect(result.current.messages[0]).toMatchObject({ status: "answered", answer: "실행 흐름이에요." });
});
