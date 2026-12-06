import { CHARACTER_ITEMS } from "../../mypage/data/characterItems";
import { getPlacement, LAYER_ORDER } from "../data/itemPlacements";

type CharacterPreviewProps = {
  baseImage: string; // 캐릭터 정면 전신 그림
  baseAspect: string; // 그림 가로/세로 비율 (예: "300 / 456")
  equippedIds: string[];
  bubbleText: string;
};

function CharacterPreview({ baseImage, baseAspect, equippedIds, bubbleText }: CharacterPreviewProps) {
  const layers = CHARACTER_ITEMS.filter((item) => equippedIds.includes(item.id))
    .map((item) => ({ item, placement: getPlacement(item.id, item.category) }))
    .sort((a, b) => LAYER_ORDER.indexOf(a.item.category) - LAYER_ORDER.indexOf(b.item.category));

  const renderLayer = ({ item, placement }: (typeof layers)[number]) => (
    <img
      key={item.id}
      src={item.image}
      alt=""
      className="pointer-events-none absolute h-auto max-w-none"
      style={{ left: `${placement.left}%`, top: `${placement.top}%`, width: `${placement.width}%` }}
    />
  );

  return (
    <div className="flex justify-center">
      {/* 미리보기 상자 (말풍선은 상자 왼쪽 위에 걸치게) */}
      <div className="relative w-full max-w-[440px]">
        <div className="absolute right-[calc(100%-56px)] top-[16%] z-20 w-[190px] break-keep rounded-[10px] bg-white px-4 py-3 text-center font-handwriting text-caption leading-[22px] text-neutral-10 shadow-50">
          {bubbleText}
          <span className="absolute -bottom-2 right-8 h-4 w-4 rotate-45 bg-white" aria-hidden="true" />
        </div>

        <div className="rounded-[15px] border-2 border-gradient-1/40 bg-white px-[18%] pb-6 pt-14 shadow-50">
          {/* 캐릭터 + 아이템 겹치기 (상자 비율은 캐릭터 그림과 같게) */}
          <div className="relative w-full" style={{ aspectRatio: baseAspect }} aria-label="착용 미리보기" role="img">
            {layers.filter((l) => l.placement.behind).map(renderLayer)}
            <img src={baseImage} alt="" className="absolute inset-0 h-full w-full object-contain" />
            {layers.filter((l) => !l.placement.behind).map(renderLayer)}
          </div>
          {/* 바닥 그림자 */}
          <div className="mx-auto mt-2 h-3 w-1/2 rounded-full bg-neutral-90/80 blur-[2px]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default CharacterPreview;
