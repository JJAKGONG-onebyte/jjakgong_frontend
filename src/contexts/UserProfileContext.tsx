import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { CHARACTER_ITEMS, normalizeEquipIds, toggleEquipIds } from "../pages/mypage/data/characterItems";
import { CHARACTER_COLORS, DEFAULT_COLOR_ID } from "../pages/character/data/characterColors";

export type CharacterId = "jjaki" | "kkongi";

export type UserProfile = {
  nickname: string;
  characterId: CharacterId;
  characterColor: string; // 캐릭터 몸 색상 (characterColors.ts의 id)
  equippedItemIds: string[];
};

// 회원가입 · 로그인 API 연동 전 기본값 (피그마 시안 상태)
const DEFAULT_PROFILE: UserProfile = {
  nickname: "송 눈송",
  characterId: "jjaki",
  characterColor: DEFAULT_COLOR_ID,
  equippedItemIds: ["head-helicopter-hat", "outfit-hoodie", "acc-angel-wings", "acc-bandage"],
};

const STORAGE_KEY = "jjakgong:userProfile";

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      nickname: parsed.nickname?.trim() || DEFAULT_PROFILE.nickname,
      characterId: parsed.characterId === "kkongi" ? "kkongi" : "jjaki",
      characterColor: CHARACTER_COLORS.some((c) => c.id === parsed.characterColor)
        ? (parsed.characterColor as string)
        : DEFAULT_COLOR_ID,
      // 예전 규칙(앞머리 + 포니테일 같이 착용 등)으로 저장된 값도 지금 규칙에 맞게 정리
      equippedItemIds: Array.isArray(parsed.equippedItemIds)
        ? normalizeEquipIds(parsed.equippedItemIds.filter((id) => CHARACTER_ITEMS.some((item) => item.id === id)))
        : DEFAULT_PROFILE.equippedItemIds,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function saveProfile(profile: UserProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 화면에서만 유지
  }
}

type UserProfileContextValue = {
  profile: UserProfile;
  updateNickname: (nickname: string) => void;
  /** 아이템 착용/해제. 같은 종류는 하나만 (액세서리는 여러 개) */
  toggleEquip: (itemId: string) => void;
  /** 캐릭터 설정 화면의 [저장하기]: 착용 아이템 · 색상을 한 번에 저장 */
  saveAppearance: (appearance: Pick<UserProfile, "equippedItemIds" | "characterColor">) => void;
  /** 캐릭터 바꾸기 (짝이 / 꽁이) — 회원가입 캐릭터 선택 등에서 사용 */
  setCharacterId: (characterId: CharacterId) => void;
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

/**
 * 사용자 정보(닉네임, 캐릭터, 착용 아이템)를 앱 전체에서 함께 쓰는 상태.
 * TODO(백엔드 연동): load/save를 회원 정보 · 캐릭터 API로 교체
 */
export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(loadProfile);

  const update = useCallback((updater: (prev: UserProfile) => UserProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      saveProfile(next);
      return next;
    });
  }, []);

  const updateNickname = useCallback(
    (nickname: string) => update((prev) => ({ ...prev, nickname })),
    [update]
  );

  const toggleEquip = useCallback(
    (itemId: string) => update((prev) => ({ ...prev, equippedItemIds: toggleEquipIds(prev.equippedItemIds, itemId) })),
    [update]
  );

  const saveAppearance = useCallback(
    (appearance: Pick<UserProfile, "equippedItemIds" | "characterColor">) =>
      update((prev) => ({ ...prev, ...appearance })),
    [update]
  );

  const setCharacterId = useCallback(
    (characterId: CharacterId) => update((prev) => ({ ...prev, characterId })),
    [update]
  );

  const value = useMemo(
    () => ({ profile, updateNickname, toggleEquip, saveAppearance, setCharacterId }),
    [profile, updateNickname, toggleEquip, saveAppearance, setCharacterId]
  );

  return <UserProfileContext.Provider value={value}>{children}</UserProfileContext.Provider>;
}

export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error("useUserProfile은 UserProfileProvider 안에서만 사용할 수 있어요.");
  }
  return context;
}
