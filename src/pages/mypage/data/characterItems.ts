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

// hair = 앞머리, hairBack = 뒷머리(포니테일 등). 앞머리와 뒷머리는 같이 착용 가능
// top = 상의, bottom = 하의 (피그마 캐릭터 설정 탭 기준)
export type ItemCategory = "head" | "hair" | "hairBack" | "top" | "bottom" | "accessory";

export type CharacterItem = {
  id: string;
  name: string;
  category: ItemCategory;
  image: string;
};

// 같은 종류는 하나만 착용 (액세서리만 여러 개 가능)
// TODO: 착용 규칙 기획 확정 후 수정
export const MULTI_EQUIP_CATEGORIES: ItemCategory[] = ["accessory"];

// 캐릭터 설정 화면의 탭 (헤어 탭에는 앞머리 + 뒷머리)
export const ITEM_TABS: { key: string; label: string; categories: ItemCategory[] }[] = [
  { key: "head", label: "머리", categories: ["head"] },
  { key: "hair", label: "헤어", categories: ["hair", "hairBack"] },
  { key: "top", label: "상의", categories: ["top"] },
  { key: "bottom", label: "하의", categories: ["bottom"] },
  { key: "accessory", label: "액세서리", categories: ["accessory"] },
];

/** 착용 목록에서 아이템을 입거나 벗긴 새 목록을 돌려준다. 같은 종류는 하나만 (액세서리는 여러 개). */
export function toggleEquipIds(equippedIds: string[], itemId: string): string[] {
  const item = CHARACTER_ITEMS.find((i) => i.id === itemId);
  if (!item) return equippedIds;
  if (equippedIds.includes(itemId)) return equippedIds.filter((id) => id !== itemId);

  const keep = MULTI_EQUIP_CATEGORIES.includes(item.category)
    ? equippedIds
    : equippedIds.filter((id) => CHARACTER_ITEMS.find((i) => i.id === id)?.category !== item.category);
  return [...keep, itemId];
}

// 캐릭터 아이템 목록 (API 연동 전 임시값). 첫 페이지 순서는 피그마 시안과 같게 맞춤.
export const CHARACTER_ITEMS: CharacterItem[] = [
  { id: "head-helicopter-hat", name: "헬리콥터 모자", category: "head", image: headHelicopterHat },
  { id: "head-angel-halo", name: "천사 링", category: "head", image: headAngelHalo },
  { id: "hair-bangs-a", name: "앞머리A", category: "hair", image: hairBangsA },
  { id: "hair-ponytail", name: "포니테일", category: "hairBack", image: hairPonytail },
  { id: "outfit-hoodie", name: "후드티", category: "top", image: outfitHoodie },
  { id: "acc-angel-wings", name: "천사 날개", category: "accessory", image: accAngelWings },
  { id: "acc-round-glasses", name: "동그란 안경", category: "accessory", image: accRoundGlasses },
  { id: "acc-bandage", name: "반창고", category: "accessory", image: accBandage },

  { id: "head-devil-horns", name: "악마 뿔", category: "head", image: headDevilHorns },
  { id: "head-graduation-cap", name: "학사모", category: "head", image: headGraduationCap },
  { id: "head-party-hat", name: "생일 모자", category: "head", image: headPartyHat },
  { id: "head-crown", name: "왕관", category: "head", image: headCrown },
  { id: "hair-bangs-b", name: "앞머리B", category: "hair", image: hairBangsB },
  { id: "hair-bangs-c", name: "앞머리C", category: "hair", image: hairBangsC },
  { id: "hair-bangs-d", name: "앞머리D", category: "hair", image: hairBangsD },
  { id: "outfit-beige-top", name: "베이지 상의", category: "top", image: outfitBeigeTop },

  { id: "outfit-blue-tshirt", name: "하늘색 티셔츠", category: "top", image: outfitBlueTshirt },
  { id: "outfit-pink-skirt", name: "분홍 치마", category: "bottom", image: outfitPinkSkirt },
  { id: "outfit-black-shorts", name: "검정 반바지", category: "bottom", image: outfitBlackShorts },
  { id: "acc-tangerine", name: "귤", category: "accessory", image: accTangerine },
  { id: "acc-strawberry-mochi", name: "딸기 찹쌀떡", category: "accessory", image: accStrawberryMochi },
];
