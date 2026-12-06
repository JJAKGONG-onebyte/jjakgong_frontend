import { useEffect, useState } from "react";
import {
  applyCharacterFromUrl,
  CHARACTER_STORAGE_KEY,
  CHARACTERS,
  CharacterAssets,
  CharacterId,
  loadCharacterId,
} from "../../../services/characterStore";

/** 사용자가 고른 캐릭터(짝이/꽁이)와 그 캐릭터의 이미지 경로 */
export function useCharacter(): CharacterAssets & { id: CharacterId } {
  const [id, setId] = useState<CharacterId>(() => {
    applyCharacterFromUrl();
    return loadCharacterId();
  });

  // 다른 탭에서 캐릭터를 바꾸면 이 탭에도 반영
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CHARACTER_STORAGE_KEY) setId(loadCharacterId());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return { id, ...CHARACTERS[id] };
}
