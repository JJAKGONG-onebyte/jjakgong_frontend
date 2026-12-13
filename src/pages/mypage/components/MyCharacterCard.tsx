import { ReactNode } from "react";
import Button from "../../../components/Button";
import ExpBar from "./ExpBar";

type MyCharacterCardProps = {
  name: string;
  /** 캐릭터 모습 (색상 · 착용 아이템 반영) */
  avatar: ReactNode;
  level: number;
  progressPercent: number;
  minutesToNextLevel: number;
  onCustomizeClick: () => void;
};

function MyCharacterCard({ name, avatar, level, progressPercent, minutesToNextLevel, onCustomizeClick }: MyCharacterCardProps) {
  const percent = Math.min(100, Math.max(0, progressPercent));

  return (
    <section className="flex flex-wrap items-center gap-6 rounded-[15px] bg-gradient-to-b from-white to-gradient-3 px-[38px] py-7 shadow-50">
      {/* 상체만 보이게 (피그마 137×137): 귀 끝을 상자 위에 맞추고 허리 아래는 잘라냄
          (아래쪽만 잘라서 모자 같은 머리 아이템은 상자 위로 보이게) */}
      <div className="relative h-[137px] w-[137px] shrink-0" style={{ clipPath: "inset(-80px -20px 0 -20px)" }}>
        <div className="absolute left-1/2 top-[-9px] w-[128px] -translate-x-1/2">{avatar}</div>
      </div>

      <div className="min-w-[220px] flex-1">
        <p className="text-body font-bold text-neutral-10">
          {name} · Lv.{level}
        </p>
        <ExpBar percent={percent} className="mt-3" />
        <p className="mt-3 text-caption text-primary-10">다음 레벨까지 남은 학습 시간 {minutesToNextLevel}분</p>
      </div>

      <Button size="lg" className="w-[190px] shrink-0" onClick={onCustomizeClick}>
        캐릭터 꾸미기
      </Button>
    </section>
  );
}

export default MyCharacterCard;
