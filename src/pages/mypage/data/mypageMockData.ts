import jjakiImage from "../../../assets/characters/jjaki.png";
import kkongiImage from "../../../assets/characters/kkongi.png";
import jjakiFrontImage from "../../../assets/characters/jjaki-front.png";
import type { CharacterId } from "../../../contexts/UserProfileContext";

// image = 얼굴이 크게 나온 그림 (마이페이지)
// fullBody = 정면 전신 그림 (캐릭터 설정 미리보기), fullBodyAspect = 그 그림의 가로/세로 비율
// TODO(디자인): 꽁이 정면 전신 그림 받으면 교체
export const CHARACTERS: Record<
  CharacterId,
  { name: string; image: string; fullBody: string; fullBodyAspect: string }
> = {
  jjaki: { name: "짝이", image: jjakiImage, fullBody: jjakiFrontImage, fullBodyAspect: "300 / 456" },
  kkongi: { name: "꽁이", image: kkongiImage, fullBody: kkongiImage, fullBodyAspect: "243 / 283" },
};

// 캐릭터 성장 정보 (학습 기록 API 연동 전 임시값)
export const characterGrowthMock = {
  level: 3,
  progressPercent: 60, // 현재 레벨에서 다음 레벨까지 채운 비율
  minutesToNextLevel: 40, // 다음 레벨까지 남은 학습 시간(분)
};
