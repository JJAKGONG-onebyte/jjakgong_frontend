import { useUserProfile } from "../../../contexts/UserProfileContext";
import type { CharacterId } from "../../../contexts/UserProfileContext";
import { CHARACTERS, CharacterAssets, isCharacterId } from "../data/characterAssets";

// 개발용: 주소에 ?character=jjaki / ?character=kkongi 를 붙이면 그 화면에서만 해당 캐릭터로 보여준다 (저장은 안 함)
function getCharacterFromUrl(): CharacterId | null {
  const fromUrl = new URLSearchParams(window.location.search).get("character");
  return isCharacterId(fromUrl) ? fromUrl : null;
}

/** 사용자 캐릭터(UserProfileContext의 characterId)와 그 캐릭터의 학습 화면용 이미지 경로 */
export function useCharacter(): CharacterAssets & { id: CharacterId } {
  const { profile } = useUserProfile();
  const id = getCharacterFromUrl() ?? profile.characterId;
  return { id, ...CHARACTERS[id] };
}
