import type { CharacterId } from "../../../contexts/UserProfileContext";
import jjakiBlue from "../../../assets/characters/colors/jjaki-blue.png";
import jjakiRed from "../../../assets/characters/colors/jjaki-red.png";
import jjakiOrange from "../../../assets/characters/colors/jjaki-orange.png";
import jjakiYellow from "../../../assets/characters/colors/jjaki-yellow.png";
import jjakiGreen from "../../../assets/characters/colors/jjaki-green.png";
import jjakiPurple from "../../../assets/characters/colors/jjaki-purple.png";
import jjakiPink from "../../../assets/characters/colors/jjaki-pink.png";
import kkongiBlue from "../../../assets/characters/colors/kkongi-blue.png";
import kkongiRed from "../../../assets/characters/colors/kkongi-red.png";
import kkongiOrange from "../../../assets/characters/colors/kkongi-orange.png";
import kkongiYellow from "../../../assets/characters/colors/kkongi-yellow.png";
import kkongiGreen from "../../../assets/characters/colors/kkongi-green.png";
import kkongiPurple from "../../../assets/characters/colors/kkongi-purple.png";
import kkongiPink from "../../../assets/characters/colors/kkongi-pink.png";

// 캐릭터 몸 색상 팔레트 (피그마 색상 시안 기준)
export type CharacterColor = {
  id: string;
  label: string;
  swatch: string; // 팔레트 동그라미 색
};

export const CHARACTER_COLORS: CharacterColor[] = [
  { id: "blue", label: "파랑", swatch: "#2B52FF" },
  { id: "red", label: "빨강", swatch: "#E8343F" },
  { id: "orange", label: "주황", swatch: "#FF9A1F" },
  { id: "yellow", label: "노랑", swatch: "#FFD95A" },
  { id: "green", label: "초록", swatch: "#13D84B" },
  { id: "purple", label: "보라", swatch: "#D93BDF" },
  { id: "pink", label: "분홍", swatch: "#FFC3E0" },
];

export const DEFAULT_COLOR_ID = "blue";

export function getCharacterColor(id: string): CharacterColor {
  return CHARACTER_COLORS.find((c) => c.id === id) ?? CHARACTER_COLORS[0];
}

// 캐릭터 · 색상별 정면 전신 그림
const COLOR_IMAGES: Record<CharacterId, Record<string, string>> = {
  jjaki: {
    blue: jjakiBlue,
    red: jjakiRed,
    orange: jjakiOrange,
    yellow: jjakiYellow,
    green: jjakiGreen,
    purple: jjakiPurple,
    pink: jjakiPink,
  },
  kkongi: {
    blue: kkongiBlue,
    red: kkongiRed,
    orange: kkongiOrange,
    yellow: kkongiYellow,
    green: kkongiGreen,
    purple: kkongiPurple,
    pink: kkongiPink,
  },
};

/** 그 캐릭터 · 색상의 전신 그림 (그 색 그림이 없으면 파랑) */
export function getCharacterBodyImage(characterId: CharacterId, colorId: string): string {
  const images = COLOR_IMAGES[characterId];
  return images[colorId] ?? images[DEFAULT_COLOR_ID];
}
