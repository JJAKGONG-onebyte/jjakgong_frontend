import jjakiImage from "../../../assets/characters/jjaki.png";
import kkongiImage from "../../../assets/characters/kkongi.png";
import type { CharacterId } from "../../../contexts/UserProfileContext";

export const CHARACTERS: Record<CharacterId, { name: string; image: string }> = {
  jjaki: { name: "짝이", image: jjakiImage },
  kkongi: { name: "꽁이", image: kkongiImage },
};

// 캐릭터 성장 정보 (학습 기록 API 연동 전 임시값)
export const characterGrowthMock = {
  level: 3,
  progressPercent: 60, // 현재 레벨에서 다음 레벨까지 채운 비율
  minutesToNextLevel: 40, // 다음 레벨까지 남은 학습 시간(분)
};
