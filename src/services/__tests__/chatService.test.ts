import { ChatError, askQuestion } from "../chatService";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

// 목업은 잠깐 기다렸다가 답한다
const ask = async (materialId: string | null, question: string) => {
  const pending = askQuestion({ materialId, question });
  jest.runAllTimers();
  return pending;
};

test("목업: 질문에 맞는 답변을 준다", async () => {
  const { answer } = await ask("m1", "프로세스랑 스레드 차이가 뭐야?");
  expect(answer).toContain("선택한 자료 기준으로");
  expect(answer).toContain("스레드");
});

test("목업: 자료가 없으면 자료 선택을 권한다", async () => {
  const { answer } = await ask(null, "오늘 뭐 공부하지?");
  expect(answer).toContain("학습 자료를 선택하면");
});

test("목업: '#실패'가 들어가면 실패한다 (실패 화면 확인용)", async () => {
  await expect(ask("m1", "#실패 테스트")).rejects.toBeInstanceOf(ChatError);
});
