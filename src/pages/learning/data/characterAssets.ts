import type { CharacterReactionType } from "../../../types/learning";
import type { CharacterId } from "../../../contexts/UserProfileContext";

type CharacterImage = {
  src: string;
  className: string; // 캐릭터마다 이미지 비율이 달라서 크기·위치를 따로 맞춘다
};

export type CharacterAssets = {
  name: string;
  head: CharacterImage; // 학습 화면 헤더 로고 옆 머리
  scene: string; // 학습 화면 캐릭터 (방 배경)
  good: CharacterImage; // 학습 종료 팝업
  modeVideo: CharacterImage; // 학습 시작 팝업 - 영상 통화형 카드
  reactions: Record<CharacterReactionType, string>;
};

const reactionImages = (dir: string): Record<CharacterReactionType, string> => ({
  start: `${dir}/start.png`,
  away: `${dir}/away.png`,
  gaze: `${dir}/gaze.png`,
  drowsy: `${dir}/drowsy.png`,
  break: `${dir}/break.png`,
  complete: `${dir}/complete.png`,
});

// Figma "프로토타입(짝이)" / "프로토타입(꽁이)" 기준
export const CHARACTERS: Record<CharacterId, CharacterAssets> = {
  jjaki: {
    name: "짝이",
    head: { src: "/assets/learning/character-head.png", className: "h-[29px] w-[28px]" },
    scene: "/assets/learning/character-image.png",
    good: {
      src: "/assets/learning/jjaki-good.png",
      className: "h-[120.94%] w-full max-w-none -translate-y-[0.12%]",
    },
    modeVideo: {
      src: "/assets/learning/mode-video-character.png",
      className: "absolute left-[6.53%] top-[3.69%] h-[134.87%] w-[88.84%] max-w-none",
    },
    reactions: reactionImages("/assets/learning/reactions"),
  },
  kkongi: {
    name: "꽁이",
    head: { src: "/assets/learning/kkongi/character-head.png", className: "h-[24px] w-[32px]" },
    scene: "/assets/learning/kkongi/character-image.png",
    good: {
      src: "/assets/learning/kkongi/kkongi-good.png",
      // 이미지가 칸을 꽉 채우면 drop-shadow 빛이 칸 경계에서 네모로 잘려서, 빛이 번질 여백을 둔다
      className: "h-full w-full object-contain object-top p-[12px]",
    },
    modeVideo: {
      src: "/assets/learning/kkongi/mode-video-character.png",
      className: "absolute left-0 top-[12px] w-full max-w-none",
    },
    reactions: reactionImages("/assets/learning/kkongi/reactions"),
  },
};

export const isCharacterId = (value: unknown): value is CharacterId =>
  typeof value === "string" && value in CHARACTERS;
