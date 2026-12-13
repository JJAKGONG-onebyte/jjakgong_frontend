// AI 문답(질문 → 답변) 창구.
// 화면/훅은 이 함수만 사용하므로, 백엔드가 준비되면 이 파일 안쪽만 교체하면 된다.
//
// TODO(백엔드 연동) — 아래 형식은 프론트 쪽 가정. 백엔드와 확정 필요
//   POST /api/learning/chat  { materialId: string | null, question: string } → { answer: string }
//   - 실패 → ChatError("ANSWER_FAILED")
//   - 확인할 것: 이전 대화도 함께 보낼지, 한 번에 받을지 스트리밍(글자가 이어서 나옴)으로 받을지,
//               자료 없이 학습 중일 때도 질문을 받을지

export type ChatAnswer = {
  answer: string; // 줄바꿈(\n) 포함 가능
};

export type AskQuestionParams = {
  materialId: string | null;
  question: string;
};

export class ChatError extends Error {
  code = "ANSWER_FAILED" as const;

  constructor() {
    super("ANSWER_FAILED");
    this.name = "ChatError";
  }
}

export async function askQuestion({ materialId, question }: AskQuestionParams): Promise<ChatAnswer> {
  return mockAskQuestion(materialId, question);
}

// ----- 아래는 목업 -----

const MOCK_DELAY_MS = 1_200;

// 질문에 들어 있는 단어로 고르는 목업 답변 (운영체제 예시 자료 기준)
const MOCK_ANSWERS: Array<[RegExp, string]> = [
  [
    /스레드|쓰레드|thread/i,
    "프로세스는 실행 중인 프로그램이고,\n스레드는 그 프로세스 안에서 실제로 실행되는 흐름이에요.\n한 프로세스 안의 스레드들은 메모리를 함께 써요.",
  ],
  [
    /프로세스|process/i,
    "프로세스는 실행 중인 프로그램이에요.\n운영체제는 프로세스마다 메모리와 CPU 시간을 나눠줘요.",
  ],
  [
    /스케줄링|schedul/i,
    "CPU 스케줄링은 여러 프로세스 중 누가 CPU를 쓸지 정하는 방법이에요.\n대표적으로 FCFS, SJF, Round Robin이 있어요.",
  ],
  [
    /페이징|paging/i,
    "페이징은 메모리를 같은 크기의 페이지로 나눠 관리하는 기법이에요.\n스케줄링이 아니라 메모리 관리에 속해요.",
  ],
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function mockAskQuestion(materialId: string | null, question: string): Promise<ChatAnswer> {
  await wait(MOCK_DELAY_MS);

  // 개발용: 질문에 "#실패" 를 넣으면 실패 화면을 확인할 수 있다
  if (question.includes("#실패")) throw new ChatError();

  const matched = MOCK_ANSWERS.find(([pattern]) => pattern.test(question));
  if (matched) {
    const prefix = materialId ? "선택한 자료 기준으로 설명할게요.\n" : "";
    return { answer: prefix + matched[1] };
  }

  return {
    answer: materialId
      ? `"${question}"에 대해 자료에서 찾아봤는데, 조금 더 구체적으로 물어봐 줄래요?\n예: "프로세스랑 스레드 차이가 뭐야?"`
      : `"${question}"에 대해 답해볼게요.\n학습 자료를 선택하면 자료 내용을 기준으로 더 정확하게 설명할 수 있어요.`,
  };
}
