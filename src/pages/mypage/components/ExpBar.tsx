type ExpBarProps = {
  percent: number; // 0 ~ 100
  className?: string;
};

/** 캐릭터 경험치 바 (마이페이지 · 캐릭터 설정 공용) */
function ExpBar({ percent, className = "" }: ExpBarProps) {
  const value = Math.min(100, Math.max(0, percent));
  return (
    <div
      role="progressbar"
      aria-label="다음 레벨까지 진행도"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`h-10 w-full overflow-hidden rounded-full border-2 border-primary-10 bg-neutral-90 ${className}`}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary-10 from-35% to-sec-80"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export default ExpBar;
