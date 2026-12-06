import Button from "../../../components/Button";

type MyCharacterCardProps = {
  name: string;
  image: string;
  level: number;
  progressPercent: number;
  minutesToNextLevel: number;
  onCustomizeClick: () => void;
};

function MyCharacterCard({ name, image, level, progressPercent, minutesToNextLevel, onCustomizeClick }: MyCharacterCardProps) {
  const percent = Math.min(100, Math.max(0, progressPercent));

  return (
    <section className="flex flex-wrap items-center gap-6 rounded-[15px] bg-gradient-to-b from-white to-gradient-3 px-[38px] py-7 shadow-50">
      <img src={image} alt={name} className="h-[120px] w-[120px] shrink-0 object-contain" />

      <div className="min-w-[220px] flex-1">
        <p className="text-body font-bold text-neutral-10">
          {name} · Lv.{level}
        </p>
        {/* 경험치 바 */}
        <div
          role="progressbar"
          aria-label="다음 레벨까지 진행도"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-3 h-10 w-full overflow-hidden rounded-full border-2 border-primary-10 bg-neutral-90"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-10 from-35% to-sec-80"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-3 text-caption text-primary-10">다음 레벨까지 남은 학습 시간 {minutesToNextLevel}분</p>
      </div>

      <Button size="lg" className="w-[190px] shrink-0" onClick={onCustomizeClick}>
        캐릭터 꾸미기
      </Button>
    </section>
  );
}

export default MyCharacterCard;
