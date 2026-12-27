import jjakiImage from "../../../assets/characters/jjaki.png";
import kkongiImage from "../../../assets/characters/kkongi.png";
import jjakiFaceNoBangs from "../../../assets/characters/parts/jjaki-face-no-bangs.png";
import type { CharacterId } from "../../../contexts/UserProfileContext";

// image = 얼굴이 크게 나온 그림 (마이페이지)
// bodySize = 색상별 정면 전신 그림의 원본 크기(px). 입히는 그림(1477×1983)과 같은 배율로 내보낸 그림이라
//   이 크기 그대로 발바닥(아래)을 맞추고 가운데에 두면 아이템 위치가 맞는다. (그림 → character/data/characterColors.ts)
// noBangsFace = 앞머리 아이템을 쓸 때 기본 앞머리(회색 머리)를 가리는 '앞머리 없는 얼굴' 그림과
//   전신 그림 안에서의 위치(px, 전신 그림 왼쪽 위 기준). 꽁이는 기본 앞머리가 없어서 필요 없음
type CharacterData = {
  name: string;
  image: string;
  bodySize: { width: number; height: number };
  noBangsFace?: { image: string; x: number; y: number; width: number; height: number };
};

export const CHARACTERS: Record<CharacterId, CharacterData> = {
  jjaki: {
    name: "짝이",
    image: jjakiImage,
    bodySize: { width: 1236, height: 1878 },
    noBangsFace: { image: jjakiFaceNoBangs, x: 179, y: 494, width: 879, height: 742 },
  },
  kkongi: { name: "꽁이", image: kkongiImage, bodySize: { width: 1417, height: 1661 } },
};

// 캐릭터 성장 정보 (학습 기록 API 연동 전 임시값)
export const characterGrowthMock = {
  level: 3,
  progressPercent: 60, // 현재 레벨에서 다음 레벨까지 채운 비율
  minutesToNextLevel: 40, // 다음 레벨까지 남은 학습 시간(분)
};
