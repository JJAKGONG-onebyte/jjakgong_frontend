const pad = (n: number) => String(n).padStart(2, "0");

/** 초 → "00:32:10" (학습 화면 상단 타이머) */
export function formatClock(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  return `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
}

/** 초 → "1시간 2분 10초" / "32분 10초" / "10초" (학습 종료 요약) */
export function formatDurationKo(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}시간 ${m}분 ${s}초`;
  if (m > 0) return `${m}분 ${s}초`;
  return `${s}초`;
}

/** 초 → "09:59" (휴식 남은 시간). 60분 이상이면 분이 그대로 커진다 (예: "60:00") */
export function formatMinSec(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  return `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
}
