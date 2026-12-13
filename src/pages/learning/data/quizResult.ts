/**
 * 이번 학습에서 푼 AI 문제의 정답·오답 수 (학습 종료 팝업의 "풀이 결과").
 * 문제 풀이 기록(useQuiz)은 화면을 새로 불러오면 사라지므로, 영상 통화형 ↔ 자료 집중형 전환에도
 * 이어지도록 결과 숫자만 sessionStorage 에 쌓는다. 새 학습을 시작하거나 학습을 종료하면 지운다.
 * 학습 세션(studySession)과 키를 나눈 이유: 타이머가 세션을 통째로 다시 저장할 때 덮어쓰지 않도록.
 * TODO(백엔드 연동): 학습 기록 API가 생기면 서버 집계로 교체
 */
export type QuizResult = { correct: number; wrong: number };

export const QUIZ_RESULT_STORAGE_KEY = "jjakgong:studySession:quizResult";

const EMPTY: QuizResult = { correct: 0, wrong: 0 };

export function loadQuizResult(): QuizResult {
  try {
    const raw = sessionStorage.getItem(QUIZ_RESULT_STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<QuizResult>;
    return {
      correct: typeof parsed.correct === "number" ? parsed.correct : 0,
      wrong: typeof parsed.wrong === "number" ? parsed.wrong : 0,
    };
  } catch {
    return EMPTY;
  }
}

/** 문제 하나가 채점될 때마다 호출 */
export function recordQuizResult(correct: boolean) {
  const prev = loadQuizResult();
  const next = correct ? { ...prev, correct: prev.correct + 1 } : { ...prev, wrong: prev.wrong + 1 };
  try {
    sessionStorage.setItem(QUIZ_RESULT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장소를 쓸 수 없으면 집계하지 않는다
  }
}

export function clearQuizResult() {
  try {
    sessionStorage.removeItem(QUIZ_RESULT_STORAGE_KEY);
  } catch {
    // 무시
  }
}

/** "총 5문제 (정답 3개 / 오답 2개)", 푼 문제가 없으면 "풀이한 문제 없음" */
export function formatQuizResult({ correct, wrong }: QuizResult): string {
  const total = correct + wrong;
  if (total === 0) return "풀이한 문제 없음";
  return `총 ${total}문제 (정답 ${correct}개 / 오답 ${wrong}개)`;
}
