import headHelicopterHat from "../../../assets/characters/items/head-helicopter-hat.png";
import headAngelHalo from "../../../assets/characters/items/head-angel-halo.png";
import headDevilHorns from "../../../assets/characters/items/head-devil-horns.png";
import headGraduationCap from "../../../assets/characters/items/head-graduation-cap.png";
import headPartyHat from "../../../assets/characters/items/head-party-hat.png";
import headCrown from "../../../assets/characters/items/head-crown.png";
import outfitHoodie from "../../../assets/characters/items/outfit-hoodie.png";
import outfitBeigeTop from "../../../assets/characters/items/outfit-beige-top.png";
import outfitBlueTshirt from "../../../assets/characters/items/outfit-blue-tshirt.png";
import outfitPinkSkirt from "../../../assets/characters/items/outfit-pink-skirt.png";
import outfitBlackShorts from "../../../assets/characters/items/outfit-black-shorts.png";
import accAngelWings from "../../../assets/characters/items/acc-angel-wings.png";
import accRoundGlasses from "../../../assets/characters/items/acc-round-glasses.png";
import accBandage from "../../../assets/characters/items/acc-bandage.png";
import accTangerine from "../../../assets/characters/items/acc-tangerine.png";
import accStrawberryMochi from "../../../assets/characters/items/acc-strawberry-mochi.png";
import hairBangsA from "../../../assets/characters/items/hair-bangs-a.png";
import hairPonytail from "../../../assets/characters/items/hair-ponytail.png";
import hairBangsB from "../../../assets/characters/items/hair-bangs-b.png";
import hairBangsC from "../../../assets/characters/items/hair-bangs-c.png";
import hairBangsD from "../../../assets/characters/items/hair-bangs-d.png";

// 캐릭터에 입힌 모습 (캐릭터 미리보기용, 모두 1477×1983 같은 크기라 그대로 겹치면 됨)
import headHelicopterHatWear from "../../../assets/characters/items/wear/head-helicopter-hat.png";
import headAngelHaloWear from "../../../assets/characters/items/wear/head-angel-halo.png";
import hairBangsAWear from "../../../assets/characters/items/wear/hair-bangs-a.png";
import hairPonytailWear from "../../../assets/characters/items/wear/hair-ponytail.png";
import outfitHoodieWear from "../../../assets/characters/items/wear/outfit-hoodie.png";
import accAngelWingsWear from "../../../assets/characters/items/wear/acc-angel-wings.png";
import accRoundGlassesWear from "../../../assets/characters/items/wear/acc-round-glasses.png";
import accBandageWear from "../../../assets/characters/items/wear/acc-bandage.png";
import headDevilHornsWear from "../../../assets/characters/items/wear/head-devil-horns.png";
import headGraduationCapWear from "../../../assets/characters/items/wear/head-graduation-cap.png";
import headPartyHatWear from "../../../assets/characters/items/wear/head-party-hat.png";
import headCrownWear from "../../../assets/characters/items/wear/head-crown.png";
import hairBangsBWear from "../../../assets/characters/items/wear/hair-bangs-b.png";
import hairBangsCWear from "../../../assets/characters/items/wear/hair-bangs-c.png";
import hairBangsDWear from "../../../assets/characters/items/wear/hair-bangs-d.png";
import outfitBeigeTopWear from "../../../assets/characters/items/wear/outfit-beige-top.png";
import outfitBlueTshirtWear from "../../../assets/characters/items/wear/outfit-blue-tshirt.png";
import outfitPinkSkirtWear from "../../../assets/characters/items/wear/outfit-pink-skirt.png";
import outfitBlackShortsWear from "../../../assets/characters/items/wear/outfit-black-shorts.png";
import accTangerineWear from "../../../assets/characters/items/wear/acc-tangerine.png";
import accStrawberryMochiWear from "../../../assets/characters/items/wear/acc-strawberry-mochi.png";

// hair = 앞머리, hairBack = 뒷머리(포니테일 등). 앞머리와 뒷머리는 같이 착용 가능
// top = 상의, bottom = 하의 (피그마 캐릭터 설정 탭 기준)
// handheld = 손에 드는 아이템 (귤, 딸기 찹쌀떡). 하나만 들 수 있고, 탭은 액세서리에 같이 보여줌
export type ItemCategory = "head" | "hair" | "hairBack" | "top" | "bottom" | "accessory" | "handheld";

export type CharacterItem = {
  id: string;
  name: string;
  category: ItemCategory;
  image: string; // 카드에 보여줄 그림
  wearImage: string; // 캐릭터에 입힌 그림 (미리보기)
  behind?: boolean; // 캐릭터 뒤에 그리는 아이템 (날개, 뒷머리)
};

// 착용 규칙
// - 머리 · 헤어(앞머리 + 포니테일) · 상의 · 하의: 각각 하나만
// - 액세서리(날개 · 안경 · 반창고): 여러 개 같이 착용 가능
// - 손에 드는 아이템(귤 · 딸기 찹쌀떡): 하나만 (액세서리와는 같이 가능)
export const MULTI_EQUIP_CATEGORIES: ItemCategory[] = ["accessory"];

/** 하나만 착용할 수 있는 묶음: 손에 드는 아이템은 따로, 나머지는 탭 단위 */
function equipSlotOf(category: ItemCategory): string {
  return category === "handheld" ? "handheld" : getTabKeyOf(category);
}

// 캐릭터 설정 화면의 탭 (헤어 탭에는 앞머리 + 뒷머리)
export const ITEM_TABS: { key: string; label: string; categories: ItemCategory[] }[] = [
  { key: "head", label: "머리", categories: ["head"] },
  { key: "hair", label: "헤어", categories: ["hair", "hairBack"] },
  { key: "top", label: "상의", categories: ["top"] },
  { key: "bottom", label: "하의", categories: ["bottom"] },
  { key: "accessory", label: "액세서리", categories: ["accessory", "handheld"] },
];

/** 아이템이 들어 있는 캐릭터 설정 탭 */
export function getTabKeyOf(category: ItemCategory): string {
  return ITEM_TABS.find((tab) => tab.categories.includes(category))?.key ?? ITEM_TABS[0].key;
}

/** 착용 목록에서 아이템을 입거나 벗긴 새 목록을 돌려준다. (착용 규칙은 위 설명 참고) */
export function toggleEquipIds(equippedIds: string[], itemId: string): string[] {
  const item = CHARACTER_ITEMS.find((i) => i.id === itemId);
  if (!item) return equippedIds;
  if (equippedIds.includes(itemId)) return equippedIds.filter((id) => id !== itemId);
  if (MULTI_EQUIP_CATEGORIES.includes(item.category)) return [...equippedIds, itemId];

  // 같은 묶음에서 하나만 착용하는 아이템은 벗기기 (여러 개 가능한 액세서리는 그대로)
  const slot = equipSlotOf(item.category);
  const keep = equippedIds.filter((id) => {
    const other = CHARACTER_ITEMS.find((i) => i.id === id);
    return other && (MULTI_EQUIP_CATEGORIES.includes(other.category) || equipSlotOf(other.category) !== slot);
  });
  return [...keep, itemId];
}

/** 저장돼 있던 목록을 착용 규칙에 맞게 정리 (하나만 되는 묶음은 마지막으로 입은 것만) */
export function normalizeEquipIds(equippedIds: string[]): string[] {
  return equippedIds.reduce<string[]>((acc, id) => (acc.includes(id) ? acc : toggleEquipIds(acc, id)), []);
}

// 캐릭터 아이템 목록 (API 연동 전 임시값). 첫 페이지 순서는 피그마 시안과 같게 맞춤.
export const CHARACTER_ITEMS: CharacterItem[] = [
  { id: "head-helicopter-hat", name: "헬리콥터 모자", category: "head", image: headHelicopterHat, wearImage: headHelicopterHatWear },
  { id: "head-angel-halo", name: "천사 링", category: "head", image: headAngelHalo, wearImage: headAngelHaloWear },
  { id: "hair-bangs-a", name: "앞머리A", category: "hair", image: hairBangsA, wearImage: hairBangsAWear },
  { id: "hair-ponytail", name: "포니테일", category: "hairBack", image: hairPonytail, wearImage: hairPonytailWear, behind: true },
  { id: "outfit-hoodie", name: "후드티", category: "top", image: outfitHoodie, wearImage: outfitHoodieWear },
  { id: "acc-angel-wings", name: "천사 날개", category: "accessory", image: accAngelWings, wearImage: accAngelWingsWear, behind: true },
  { id: "acc-round-glasses", name: "동그란 안경", category: "accessory", image: accRoundGlasses, wearImage: accRoundGlassesWear },
  { id: "acc-bandage", name: "반창고", category: "accessory", image: accBandage, wearImage: accBandageWear },

  { id: "head-devil-horns", name: "악마 뿔", category: "head", image: headDevilHorns, wearImage: headDevilHornsWear },
  { id: "head-graduation-cap", name: "학사모", category: "head", image: headGraduationCap, wearImage: headGraduationCapWear },
  { id: "head-party-hat", name: "생일 모자", category: "head", image: headPartyHat, wearImage: headPartyHatWear },
  { id: "head-crown", name: "왕관", category: "head", image: headCrown, wearImage: headCrownWear },
  { id: "hair-bangs-b", name: "앞머리B", category: "hair", image: hairBangsB, wearImage: hairBangsBWear },
  { id: "hair-bangs-c", name: "앞머리C", category: "hair", image: hairBangsC, wearImage: hairBangsCWear },
  { id: "hair-bangs-d", name: "앞머리D", category: "hair", image: hairBangsD, wearImage: hairBangsDWear },
  { id: "outfit-beige-top", name: "베이지 상의", category: "top", image: outfitBeigeTop, wearImage: outfitBeigeTopWear },

  { id: "outfit-blue-tshirt", name: "하늘색 티셔츠", category: "top", image: outfitBlueTshirt, wearImage: outfitBlueTshirtWear },
  { id: "outfit-pink-skirt", name: "분홍 치마", category: "bottom", image: outfitPinkSkirt, wearImage: outfitPinkSkirtWear },
  { id: "outfit-black-shorts", name: "검정 반바지", category: "bottom", image: outfitBlackShorts, wearImage: outfitBlackShortsWear },
  { id: "acc-tangerine", name: "귤", category: "handheld", image: accTangerine, wearImage: accTangerineWear },
  { id: "acc-strawberry-mochi", name: "딸기 찹쌀떡", category: "handheld", image: accStrawberryMochi, wearImage: accStrawberryMochiWear },
];
