import type { CharacterReactionType } from "../types/learning";

export type CharacterId = "jjaki" | "kkongi";

export const DEFAULT_CHARACTER_ID: CharacterId = "jjaki";

// 회원가입(초기 캐릭터 선택)에서 고른 캐릭터를 저장하는 키.
// 지금은 localStorage에 두고, 회원 정보 API가 생기면 load/save 함수만 바꾸면 된다.
export const CHARACTER_STORAGE_KEY = "jjakgong:characterId";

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

const isCharacterId = (value: unknown): value is CharacterId =>
  typeof value === "string" && value in CHARACTERS;

export function loadCharacterId(): CharacterId {
  try {
    const saved = window.localStorage.getItem(CHARACTER_STORAGE_KEY);
    return isCharacterId(saved) ? saved : DEFAULT_CHARACTER_ID;
  } catch {
    return DEFAULT_CHARACTER_ID;
  }
}

// 초기 캐릭터 선택의 "가입하기"에서 호출한다 (예: saveCharacterId("kkongi"))
export function saveCharacterId(id: CharacterId) {
  try {
    window.localStorage.setItem(CHARACTER_STORAGE_KEY, id);
  } catch {
    // 저장이 막힌 환경(시크릿 모드 등)에서는 기본 캐릭터로 동작
  }
}

// 개발용: 주소에 ?character=kkongi 를 붙이면 그 캐릭터로 저장하고 보여준다
export function applyCharacterFromUrl(): void {
  const fromUrl = new URLSearchParams(window.location.search).get("character");
  if (isCharacterId(fromUrl)) saveCharacterId(fromUrl);
}
