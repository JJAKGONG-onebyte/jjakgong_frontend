import { useCallback, useEffect, useRef, useState } from "react";
import {
  clearStudySession,
  getBreakRemainingSeconds,
  getElapsedSeconds,
  loadOrStartStudySession,
  saveStudySession,
  StudySession,
} from "../data/studySession";

type UseStudyTimerOptions = {
  /** 설정 시간(뽀모도로)에 도달했을 때 한 번 호출. 타이머는 멈추지 않고 계속 흐른다. */
  onTargetReached?: (targetMinutes: number) => void;
};

/**
 * 학습 화면 상단 타이머.
 * 시작 시각을 기준으로 계산해서 탭이 백그라운드에 있어도, 모드 전환·새로고침을 해도 시간이 어긋나지 않는다.
 */
export function useStudyTimer({ onTargetReached }: UseStudyTimerOptions = {}) {
  const [session, setSession] = useState<StudySession>(loadOrStartStudySession);
  const [now, setNow] = useState(Date.now);

  const onTargetReachedRef = useRef(onTargetReached);
  onTargetReachedRef.current = onTargetReached;

  const update = useCallback((updater: (prev: StudySession) => StudySession) => {
    setSession((prev) => {
      const next = updater(prev);
      saveStudySession(next);
      return next;
    });
    setNow(Date.now());
  }, []);

  // 1초마다 다시 계산. 휴식 중에도 남은 휴식 시간을 보여주려고 계속 돈다 (학습 시간은 멈춘 채로 계산됨)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const elapsedSec = getElapsedSeconds(session, now);
  const breakRemainingSec = getBreakRemainingSeconds(session, now);

  const targetSec = session.targetMinutes !== null ? session.targetMinutes * 60 : null;

  // 설정 시간 도달 → 한 번만 알림 (StrictMode 의 이중 실행도 ref 로 막는다)
  const notifiedRef = useRef(false);
  useEffect(() => {
    if (targetSec === null || session.targetNotified || notifiedRef.current || elapsedSec < targetSec) return;
    notifiedRef.current = true;
    update((prev) => ({ ...prev, targetNotified: true }));
    onTargetReachedRef.current?.(session.targetMinutes as number);
  }, [elapsedSec, targetSec, session.targetNotified, session.targetMinutes, update]);

  // 휴식하기: 학습 시간을 멈추고 휴식 시간을 잰다
  const pause = useCallback(
    () => update((prev) => (prev.pausedAt !== null ? prev : { ...prev, pausedAt: Date.now() })),
    [update]
  );
  const resume = useCallback(
    () =>
      update((prev) =>
        prev.pausedAt === null ? prev : { ...prev, pausedMs: prev.pausedMs + (Date.now() - prev.pausedAt), pausedAt: null }
      ),
    [update]
  );

  // 학습 종료: 다음 학습이 이 시간을 이어받지 않도록 지운다
  const finish = useCallback(() => clearStudySession(), []);

  return {
    elapsedSec,
    targetSec, // null = 타이머 없이 학습
    isOverTarget: targetSec !== null && elapsedSec >= targetSec,
    paused: session.pausedAt !== null, // 휴식 중
    breakSec: session.breakMinutes * 60,
    breakRemainingSec, // 휴식 중이 아니면 null
    webcamTracking: session.webcamTracking, // 시작 팝업에서 고른 집중 트래킹 초기값
    pause,
    resume,
    finish,
  };
}
