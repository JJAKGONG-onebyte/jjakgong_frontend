import type { ItemCategory } from "../../mypage/data/characterItems";

/**
 * 미리보기에서 아이템을 캐릭터 위에 놓는 위치 (캐릭터 그림 기준 %)
 *
 * ⚠️ 임시 방식: 지금 아이템 그림은 카드용이라 위치를 직접 정해서 겹친다.
 * TODO(디자인): 아이템을 캐릭터와 같은 크기 · 입은 위치에 맞춘 투명 PNG로 받으면
 *   위치 없이 그림을 그대로 겹치면 되므로 이 파일은 지우면 된다.
 */
export type Placement = {
  left: number; // %
  top: number; // %
  width: number; // %
  behind?: boolean; // 캐릭터 뒤에 그릴지 (날개, 뒷머리)
};

// 종류별 기본 위치 (짝이 정면 그림 jjaki-front.png 기준)
export const CATEGORY_PLACEMENTS: Record<ItemCategory, Placement> = {
  head: { left: 29, top: 5, width: 42 },
  hair: { left: 17, top: 19, width: 66 },
  hairBack: { left: 70, top: 25, width: 28, behind: true },
  top: { left: 5, top: 58, width: 90 },
  bottom: { left: 20, top: 82, width: 60 },
  accessory: { left: 25, top: 34, width: 50 },
};

// 아이템별로 기본 위치와 다른 것만 따로
export const ITEM_PLACEMENTS: Record<string, Placement> = {
  "head-angel-halo": { left: 26, top: 0, width: 48 },
  "head-devil-horns": { left: 18, top: 13, width: 64 },
  "head-party-hat": { left: 35, top: -2, width: 30 },
  "acc-angel-wings": { left: -6, top: 58, width: 112, behind: true },
  "acc-round-glasses": { left: 25, top: 36, width: 50 },
  "acc-bandage": { left: 19, top: 48, width: 15 },
  "acc-tangerine": { left: 74, top: 74, width: 22 },
  "acc-strawberry-mochi": { left: 74, top: 74, width: 22 },
};

export function getPlacement(itemId: string, category: ItemCategory): Placement {
  return ITEM_PLACEMENTS[itemId] ?? CATEGORY_PLACEMENTS[category];
}

// 겹치는 순서 (아래 → 위)
export const LAYER_ORDER: ItemCategory[] = ["hairBack", "top", "bottom", "hair", "accessory", "head"];
