import type { CharacterId } from "../../../contexts/UserProfileContext";
import { CHARACTER_ITEMS, ItemCategory } from "../../mypage/data/characterItems";
import { CHARACTERS } from "../../mypage/data/mypageMockData";
import { getCharacterBodyImage } from "../data/characterColors";

type CharacterAvatarProps = {
  characterId: CharacterId;
  colorId: string;
  equippedIds: string[];
  /** 크기 · 여백 (너비를 정하면 높이는 비율대로) */
  className?: string;
  ariaLabel?: string;
};

// 입히는 그림(1477×1983)과 같은 비율의 상자 위에 캐릭터와 아이템을 겹친다
const WEAR_CANVAS = { width: 1477, height: 1983 };

// 겹치는 순서 (아래 → 위)
const LAYER_ORDER: ItemCategory[] = ["hairBack", "top", "bottom", "hair", "accessory", "head", "handheld"];

/** 고른 색 · 착용 아이템이 반영된 캐릭터 모습 (캐릭터 설정 미리보기 · 마이페이지 공용) */
function CharacterAvatar({ characterId, colorId, equippedIds, className = "", ariaLabel }: CharacterAvatarProps) {
  const character = CHARACTERS[characterId];
  const bodyImage = getCharacterBodyImage(characterId, colorId);

  const layers = CHARACTER_ITEMS.filter((item) => equippedIds.includes(item.id)).sort(
    (a, b) => LAYER_ORDER.indexOf(a.category) - LAYER_ORDER.indexOf(b.category)
  );

  // 캐릭터: 발바닥(아래) 기준 · 가운데 정렬, 원본 크기 그대로 (입히는 그림과 같은 배율)
  const { bodySize, noBangsFace } = character;
  const bodyWidthPct = (bodySize.width / WEAR_CANVAS.width) * 100;
  const bodyLeft = (WEAR_CANVAS.width - bodySize.width) / 2; // 상자 안 전신 그림의 왼쪽 위 (px)
  const bodyTop = WEAR_CANVAS.height - bodySize.height;

  // 앞머리 아이템을 쓰면 기본 앞머리를 '앞머리 없는 얼굴'로 덮는다
  const wearingBangs = layers.some((item) => item.category === "hair");
  const showNoBangsFace = wearingBangs && noBangsFace;

  const renderLayer = (item: (typeof layers)[number]) => (
    <img key={item.id} src={item.wearImage} alt="" className="pointer-events-none absolute inset-0 h-full w-full" />
  );

  return (
    <div
      className={`relative ${className}`}
      style={{ aspectRatio: `${WEAR_CANVAS.width} / ${WEAR_CANVAS.height}` }}
      role="img"
      aria-label={ariaLabel ?? character.name}
    >
      {layers.filter((item) => item.behind).map(renderLayer)}
      <img
        src={bodyImage}
        alt=""
        className="absolute bottom-0"
        style={{ width: `${bodyWidthPct}%`, left: `${(100 - bodyWidthPct) / 2}%` }}
      />
      {showNoBangsFace && (
        <img
          src={noBangsFace.image}
          alt=""
          className="pointer-events-none absolute"
          style={{
            left: `${((bodyLeft + noBangsFace.x) / WEAR_CANVAS.width) * 100}%`,
            top: `${((bodyTop + noBangsFace.y) / WEAR_CANVAS.height) * 100}%`,
            width: `${(noBangsFace.width / WEAR_CANVAS.width) * 100}%`,
          }}
        />
      )}
      {layers.filter((item) => !item.behind).map(renderLayer)}
    </div>
  );
}

export default CharacterAvatar;
