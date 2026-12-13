import { clearQuizResult, formatQuizResult, loadQuizResult, recordQuizResult } from "../quizResult";
import { clearStudySession, startStudySession } from "../studySession";

beforeEach(() => sessionStorage.clear());

test("풀이 결과 문구", () => {
  expect(formatQuizResult({ correct: 0, wrong: 0 })).toBe("풀이한 문제 없음");
  expect(formatQuizResult({ correct: 3, wrong: 2 })).toBe("총 5문제 (정답 3개 / 오답 2개)");
});

test("정답·오답을 쌓고 지울 수 있다", () => {
  recordQuizResult(true);
  recordQuizResult(true);
  recordQuizResult(false);
  expect(loadQuizResult()).toEqual({ correct: 2, wrong: 1 });
  clearQuizResult();
  expect(loadQuizResult()).toEqual({ correct: 0, wrong: 0 });
});

test("새 학습을 시작하거나 학습을 종료하면 이전 풀이 결과가 지워진다", () => {
  recordQuizResult(true);
  startStudySession({ useTimer: true, studyMinutes: 25, webcamTracking: true });
  expect(loadQuizResult()).toEqual({ correct: 0, wrong: 0 });

  recordQuizResult(false);
  clearStudySession();
  expect(loadQuizResult()).toEqual({ correct: 0, wrong: 0 });
});
