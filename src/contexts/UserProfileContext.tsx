import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { CHARACTER_ITEMS, MULTI_EQUIP_CATEGORIES } from "../pages/mypage/data/characterItems";

export type CharacterId = "jjaki" | "kkongi";

export type UserProfile = {
  nickname: string;
  characterId: CharacterId;
  equippedItemIds: string[];
};

// 회원가입 · 로그인 API 연동 전 기본값 (피그마 시안 상태)
const DEFAULT_PROFILE: UserProfile = {
  nickname: "송 눈송",
  characterId: "jjaki",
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
      equippedItemIds: Array.isArray(parsed.equippedItemIds)
        ? parsed.equippedItemIds.filter((id) => CHARACTER_ITEMS.some((item) => item.id === id))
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
    (itemId: string) =>
      update((prev) => {
        const item = CHARACTER_ITEMS.find((i) => i.id === itemId);
        if (!item) return prev;

        if (prev.equippedItemIds.includes(itemId)) {
          return { ...prev, equippedItemIds: prev.equippedItemIds.filter((id) => id !== itemId) };
        }

        // 하나만 착용하는 종류면 같은 종류의 다른 아이템은 벗기기
        const keep = MULTI_EQUIP_CATEGORIES.includes(item.category)
          ? prev.equippedItemIds
          : prev.equippedItemIds.filter(
              (id) => CHARACTER_ITEMS.find((i) => i.id === id)?.category !== item.category
            );
        return { ...prev, equippedItemIds: [...keep, itemId] };
      }),
    [update]
  );

  const setCharacterId = useCallback(
    (characterId: CharacterId) => update((prev) => ({ ...prev, characterId })),
    [update]
  );

  const value = useMemo(
    () => ({ profile, updateNickname, toggleEquip, setCharacterId }),
    [profile, updateNickname, toggleEquip, setCharacterId]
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
