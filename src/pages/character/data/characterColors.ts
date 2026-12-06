// 캐릭터 몸 색상 팔레트 (피그마 색상 시안 기준)
// image: 그 색 캐릭터 전신 그림 → src/assets/characters/colors/ 에 넣고 여기 연결
// TODO(디자인): 색상별 전신 그림 받으면 image 채우기 (없으면 기본 그림으로 미리보기)
export type CharacterColor = {
  id: string;
  label: string;
  swatch: string; // 팔레트 동그라미 색
  image?: string;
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
