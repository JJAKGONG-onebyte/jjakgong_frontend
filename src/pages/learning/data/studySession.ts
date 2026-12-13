import { loadStudySettings } from "../../settings/data/studySettings";
import { clearQuizResult } from "./quizResult";

/**
 * 진행 중인 학습 1회의 정보.
 * 학습 시작 팝업의 "시작하기"에서 만들고, 학습 종료 팝업의 "학습 종료"에서 지운다.
 * 영상 통화형 ↔ 자료 집중형 전환이나 새로고침에도 타이머가 이어지도록 sessionStorage(탭 단위)에 둔다.
 * TODO(백엔드 연동): 학습 세션 생성 API가 생기면 startedAt 등은 서버 값으로 교체
 */
export type StudySession = {
  startedAt: number; // 시작 시각 (ms)
  targetMinutes: number | null; // 뽀모도로 설정 시간. null = 타이머 없이 학습
  webcamTracking: boolean;
  breakMinutes: number; // 휴식하기 1회 길이 (학습 설정 페이지의 휴식 시간)
  pausedMs: number; // 지금까지 일시정지한 시간의 합 (휴식하기)
  pausedAt: number | null; // 일시정지 중이면 그 시작 시각
  targetNotified: boolean; // 설정 시간 도달 시 휴식 권유를 이미 보냈는지 (모드 전환 후 중복 방지)
};

export const STUDY_SESSION_STORAGE_KEY = "jjakgong:studySession";

export type StudySessionOptions = {
  useTimer: boolean;
  studyMinutes: number;
  webcamTracking: boolean;
};

export function saveStudySession(session: StudySession) {
  try {
    sessionStorage.setItem(STUDY_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // 저장소를 쓸 수 없으면 화면에서만 유지 (모드 전환 시 타이머가 처음부터 다시 시작)
  }
}

/** 새 학습을 시작한다. 이전에 진행 중이던 학습 정보는 덮어쓴다. */
export function startStudySession(options: StudySessionOptions, now = Date.now()): StudySession {
  const session: StudySession = {
    startedAt: now,
    targetMinutes: options.useTimer ? options.studyMinutes : null,
    webcamTracking: options.webcamTracking,
    breakMinutes: loadStudySettings().breakMinutes,
    pausedMs: 0,
    pausedAt: null,
    targetNotified: false,
  };
  saveStudySession(session);
  clearQuizResult(); // 이전 학습의 풀이 결과가 섞이지 않도록
  return session;
}

function loadStudySession(): StudySession | null {
  try {
    const raw = sessionStorage.getItem(STUDY_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudySession>;
    if (typeof parsed.startedAt !== "number") return null;
    return {
      startedAt: parsed.startedAt,
      targetMinutes: typeof parsed.targetMinutes === "number" ? parsed.targetMinutes : null,
      webcamTracking: parsed.webcamTracking ?? true,
      breakMinutes: typeof parsed.breakMinutes === "number" ? parsed.breakMinutes : loadStudySettings().breakMinutes,
      pausedMs: parsed.pausedMs ?? 0,
      pausedAt: parsed.pausedAt ?? null,
      targetNotified: parsed.targetNotified ?? false,
    };
  } catch {
    return null;
  }
}

/**
 * 진행 중인 학습을 불러온다.
 * 시작 팝업을 거치지 않고 /studyA 등으로 바로 들어오면 학습 설정 페이지의 값으로 새로 시작한다.
 */
export function loadOrStartStudySession(): StudySession {
  const saved = loadStudySession();
  if (saved) return saved;
  const settings = loadStudySettings();
  return startStudySession({
    useTimer: true,
    studyMinutes: settings.studyMinutes,
    webcamTracking: settings.webcamTracking,
  });
}

/** 휴식 중이면 남은 휴식 시간(초), 아니면 null. 0이면 휴식 시간이 끝났지만 아직 학습을 다시 시작하지 않은 상태 */
export function getBreakRemainingSeconds(session: StudySession, now = Date.now()): number | null {
  if (session.pausedAt === null) return null;
  const restedSec = Math.floor(Math.max(0, now - session.pausedAt) / 1000);
  return Math.max(0, session.breakMinutes * 60 - restedSec);
}

export function clearStudySession() {
  try {
    sessionStorage.removeItem(STUDY_SESSION_STORAGE_KEY);
  } catch {
    // 무시
  }
  clearQuizResult();
}

/** 일시정지 시간을 뺀 실제 학습 시간 (초) */
export function getElapsedSeconds(session: StudySession, now = Date.now()): number {
  const pausedNow = session.pausedAt !== null ? Math.max(0, now - session.pausedAt) : 0;
  const elapsedMs = now - session.startedAt - session.pausedMs - pausedNow;
  return Math.max(0, Math.floor(elapsedMs / 1000));
}
