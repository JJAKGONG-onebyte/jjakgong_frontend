import { act, renderHook } from "@testing-library/react";
import { useStudyTimer } from "../useStudyTimer";
import { startStudySession, STUDY_SESSION_STORAGE_KEY } from "../../data/studySession";

const START = new Date("2026-12-13T10:00:00").getTime();

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(START);
  sessionStorage.clear();
  localStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

test("시작 팝업의 설정 시간으로 1초마다 흐른다", () => {
  startStudySession({ useTimer: true, studyMinutes: 25, webcamTracking: false });
  const { result } = renderHook(() => useStudyTimer());

  expect(result.current.elapsedSec).toBe(0);
  expect(result.current.targetSec).toBe(25 * 60);
  expect(result.current.webcamTracking).toBe(false);

  advance(3_000);
  expect(result.current.elapsedSec).toBe(3);
});

test("타이머 없이 학습하면 목표 시간이 없다", () => {
  startStudySession({ useTimer: false, studyMinutes: 25, webcamTracking: true });
  const { result } = renderHook(() => useStudyTimer());
  expect(result.current.targetSec).toBeNull();
});

test("시작 팝업을 거치지 않으면 학습 설정 값(기본 50분)으로 시작한다", () => {
  const { result } = renderHook(() => useStudyTimer());
  expect(result.current.targetSec).toBe(50 * 60);
  expect(sessionStorage.getItem(STUDY_SESSION_STORAGE_KEY)).not.toBeNull();
});

test("모드 전환(다시 마운트)해도 시간이 이어진다", () => {
  startStudySession({ useTimer: true, studyMinutes: 25, webcamTracking: true });
  const { unmount } = renderHook(() => useStudyTimer());
  advance(10_000);
  unmount();

  const { result } = renderHook(() => useStudyTimer());
  expect(result.current.elapsedSec).toBe(10);
});

test("설정 시간에 도달하면 한 번만 알리고 계속 흐른다", () => {
  startStudySession({ useTimer: true, studyMinutes: 5, webcamTracking: true });
  const onTargetReached = jest.fn();
  const { result } = renderHook(() => useStudyTimer({ onTargetReached }));

  advance(5 * 60_000);
  expect(onTargetReached).toHaveBeenCalledTimes(1);
  expect(onTargetReached).toHaveBeenCalledWith(5);
  expect(result.current.isOverTarget).toBe(true);

  advance(10_000);
  expect(result.current.elapsedSec).toBe(5 * 60 + 10);
  expect(onTargetReached).toHaveBeenCalledTimes(1);
});

test("일시정지한 시간은 학습 시간에서 빠진다", () => {
  startStudySession({ useTimer: true, studyMinutes: 25, webcamTracking: true });
  const { result } = renderHook(() => useStudyTimer());

  advance(10_000);
  act(() => result.current.pause());
  advance(60_000);
  expect(result.current.elapsedSec).toBe(10);
  expect(result.current.paused).toBe(true);

  act(() => result.current.resume());
  advance(5_000);
  expect(result.current.elapsedSec).toBe(15);
});

test("학습을 종료하면 진행 정보가 지워진다", () => {
  startStudySession({ useTimer: true, studyMinutes: 25, webcamTracking: true });
  const { result } = renderHook(() => useStudyTimer());
  act(() => result.current.finish());
  expect(sessionStorage.getItem(STUDY_SESSION_STORAGE_KEY)).toBeNull();
});

test("휴식 중에는 학습 설정의 휴식 시간에서 남은 시간을 센다", () => {
  localStorage.setItem("jjakgong:studySettings", JSON.stringify({ breakMinutes: 5 }));
  startStudySession({ useTimer: true, studyMinutes: 25, webcamTracking: true });
  const { result } = renderHook(() => useStudyTimer());

  expect(result.current.breakRemainingSec).toBeNull();

  act(() => result.current.pause());
  expect(result.current.breakSec).toBe(5 * 60);
  expect(result.current.breakRemainingSec).toBe(5 * 60);

  advance(60_000);
  expect(result.current.breakRemainingSec).toBe(4 * 60);

  // 휴식 시간이 끝나도 자동으로 다시 시작하지 않는다
  advance(10 * 60_000);
  expect(result.current.breakRemainingSec).toBe(0);
  expect(result.current.paused).toBe(true);
  expect(result.current.elapsedSec).toBe(0);

  act(() => result.current.resume());
  expect(result.current.breakRemainingSec).toBeNull();
});
